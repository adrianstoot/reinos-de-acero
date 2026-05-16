@echo off
cd /d "%~dp0"

if not exist "dist\index.html" (
  echo Build no encontrada. Generando dist...
  call npm run build
)

echo.
echo Abriendo demo en http://127.0.0.1:5181/
echo Deja esta ventana abierta mientras pruebas el juego.
echo.

start "" "http://127.0.0.1:5181/"
python -m http.server -b 127.0.0.1 -d "%~dp0dist" 5181
pause
