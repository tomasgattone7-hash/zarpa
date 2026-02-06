# Plan de mejoras de seguridad

## Objetivo
Reducir riesgos comunes en sitios estáticos y endurecer la superficie de ataque del sitio.

## Pasos recomendados
1. **Agregar Subresource Integrity (SRI) y `crossorigin` en recursos externos.**
   - Añadir `integrity` y `crossorigin="anonymous"` para Font Awesome.
   - Verificar el hash oficial en el proveedor antes de fijarlo.

2. **Considerar autoalojar fuentes e íconos.**
   - Descargar fuentes e íconos y servirlos desde el mismo dominio para reducir dependencia de CDNs.

3. **Definir una Content Security Policy (CSP).**
   - Usar cabeceras o meta tag con reglas que permitan solo los orígenes estrictamente necesarios.
   - Ejemplo base (ajustar según assets reales):
     ```
     Content-Security-Policy: default-src 'self'; img-src 'self' data:; style-src 'self' https://fonts.googleapis.com https://cdnjs.cloudflare.com; font-src 'self' https://fonts.gstatic.com https://cdnjs.cloudflare.com; script-src 'self'
     ```

4. **Agregar cabeceras de seguridad en el servidor.**
   - `X-Content-Type-Options: nosniff`
   - `Referrer-Policy: strict-origin-when-cross-origin`
   - `Permissions-Policy: geolocation=(), camera=(), microphone=()`
   - `Strict-Transport-Security: max-age=31536000; includeSubDomains` (solo si se sirve por HTTPS)

5. **Eliminar manejadores inline y usar JS separado.**
   - Reemplazar `onclick` en HTML por listeners en `script.js` para que CSP pueda ser más estricta.

6. **Definir el flujo seguro del formulario de contacto.**
   - Implementar backend con validación y sanitización del lado servidor.
   - Añadir protección contra spam (captcha invisible o rate limiting).

7. **Auditar assets y dependencias.**
   - Revisar archivos estáticos por contenido inesperado y mantener versiones actualizadas.

8. **Habilitar HTTPS y redirección automática.**
   - Forzar HTTPS y evitar contenido mixto.

## Checklist de verificación
- [ ] Recursos externos con SRI.
- [ ] CSP aplicada y sin errores en consola.
- [ ] Cabeceras de seguridad configuradas.
- [ ] Sin manejadores inline en HTML.
- [ ] Formulario protegido en backend.
- [ ] HTTPS forzado.
