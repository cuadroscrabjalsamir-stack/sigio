package com.sedapal.sigio.negocio.servicio;

import io.minio.MinioClient;
import io.minio.PutObjectArgs;
import io.minio.RemoveObjectArgs;
import io.minio.StatObjectArgs;
import io.minio.errors.MinioException;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.security.SecureRandom;
import java.util.Base64;

@Service
@RequiredArgsConstructor
@Slf4j
public class MinioStorageService {

    private final MinioClient minioClient;

    @Value("${minio.bucket}")
    private String bucket;

    @PostConstruct
    public void init() {
        try {
            boolean existe = minioClient.bucketExists(io.minio.BucketExistsArgs.builder().bucket(bucket).build());
            if (!existe) {
                minioClient.makeBucket(io.minio.MakeBucketArgs.builder().bucket(bucket).build());
            }
        } catch (Exception e) {
            log.warn("No se pudo verificar/crear el bucket MinIO: {}", e.getMessage());
        }
    }

    public String subirArchivo(MultipartFile file, String carpeta) {
        try {
            String nombreArchivo = carpeta + "/" + generarNombreUnico(file.getOriginalFilename());
            minioClient.putObject(PutObjectArgs.builder()
                .bucket(bucket)
                .object(nombreArchivo)
                .stream(file.getInputStream(), file.getSize(), -1)
                .contentType(file.getContentType())
                .build());
            return "/" + bucket + "/" + nombreArchivo;
        } catch (Exception e) {
            throw new RuntimeException("Error subiendo archivo a MinIO: " + e.getMessage(), e);
        }
    }

    public void eliminarArchivo(String nombreObjeto) {
        try {
            minioClient.removeObject(RemoveObjectArgs.builder().bucket(bucket).object(nombreObjeto).build());
        } catch (Exception e) {
            log.warn("No se pudo eliminar el objeto {}: {}", nombreObjeto, e.getMessage());
        }
    }

    public boolean existe(String nombreObjeto) {
        try {
            minioClient.statObject(StatObjectArgs.builder().bucket(bucket).object(nombreObjeto).build());
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    private String generarNombreUnico(String nombreOriginal) {
        String timestamp = String.valueOf(System.currentTimeMillis());
        String aleatorio = Base64.getUrlEncoder().withoutPadding()
            .encodeToString(new SecureRandom().generateSeed(6));
        String extension = "";
        if (nombreOriginal != null && nombreOriginal.contains(".")) {
            extension = nombreOriginal.substring(nombreOriginal.lastIndexOf("."));
        }
        return timestamp + "_" + aleatorio + extension;
    }
}
