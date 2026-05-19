# Jueguito Onlain

## Entorno

```powershell
conda env create -f environment.yml
conda activate jueguito-onlain
```

## Ejecutar pruebas

```powershell
conda run -n jueguito-onlain python -m pytest
```

## Ejecutar el juego

```powershell
conda run -n jueguito-onlain python -m src.main
```

## Ejecutar el juego en Windows

```powershell
.\run_game_windows.bat
```

El `.bat` asume que `conda` ya esta disponible en `PATH`.
