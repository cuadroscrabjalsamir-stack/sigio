package com.sedapal.sigio.seguridad;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtFilter jwtFilter;
    private final UserDetailsService userDetailsService;

    public SecurityConfig(JwtFilter jwtFilter, UserDetailsService userDetailsService) {
        this.jwtFilter = jwtFilter;
        this.userDetailsService = userDetailsService;
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .csrf(csrf -> csrf.disable())
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> {
                // Auth y docs abiertos
                auth.requestMatchers("/auth/**", "/api-docs/**", "/swagger-ui/**", "/swagger-ui.html", "/v3/api-docs/**").permitAll();
                auth.requestMatchers("/actuator/**").permitAll();
                // Consulta publica de estado por ticket (CU-02)
                auth.requestMatchers("/incidencias/codigo/**").permitAll();
                // Admin only
                auth.requestMatchers("/admin/**").hasRole("ADMIN");
                // Coordinador
                auth.requestMatchers("/cierres/**").hasAnyRole("COORDINADOR", "ADMIN", "GERENCIA");
                // Jefe de cuadrilla
                auth.requestMatchers("/ordenes/**").hasAnyRole("JEFE_CUADRILLA", "COORDINADOR", "ADMIN");
                // Ciudadano: registrar su incidencia (CU-01) y consultar solo las propias
                auth.requestMatchers(HttpMethod.POST, "/incidencias")
                    .hasAnyRole("OPERADOR", "COORDINADOR", "ADMIN", "GERENCIA", "CIUDADANO");
                auth.requestMatchers(HttpMethod.GET, "/incidencias/mias")
                    .hasAnyRole("OPERADOR", "COORDINADOR", "ADMIN", "GERENCIA", "CIUDADANO");
                // Gestion institucional de incidencias (listado global, prioridad, estado, historial)
                auth.requestMatchers("/incidencias/**").hasAnyRole("OPERADOR", "COORDINADOR", "ADMIN", "GERENCIA");
                // El ciudadano solo accede a su propio registro del padron
                auth.requestMatchers(HttpMethod.GET, "/ciudadanos/me").authenticated();
                // Gestion del padron de ciudadanos
                auth.requestMatchers("/ciudadanos/**").hasAnyRole("OPERADOR", "COORDINADOR", "ADMIN", "GERENCIA");
                // Reportes y dashboard
                auth.requestMatchers("/reportes/**", "/dashboard/**").hasAnyRole("GERENCIA", "COORDINADOR", "ADMIN", "OPERADOR");
                // Notificaciones
                auth.requestMatchers("/notificaciones/**").hasAnyRole("OPERADOR", "COORDINADOR", "ADMIN");
                // Catalogos lectura
                auth.requestMatchers("/zonas/**", "/cuadrillas/**", "/tecnicos/**", "/materiales/**").authenticated();
                // Cualquier otra requiere autenticacion
                auth.anyRequest().authenticated();
            })
            .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOriginPatterns(List.of("*"));
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(
            UserDetailsService userDetailsService,
            PasswordEncoder passwordEncoder) {
        DaoAuthenticationProvider authProvider = new DaoAuthenticationProvider();
        authProvider.setUserDetailsService(userDetailsService);
        authProvider.setPasswordEncoder(passwordEncoder);
        return new ProviderManager(authProvider);
    }
}
