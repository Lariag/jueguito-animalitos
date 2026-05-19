// =============================================================================
// levels.js — Lista estática de niveles (hardcodeada)
// Para el modo procedural se usa LevelGenerator; los niveles PNG apuntan a
// assets/levels/nivel_XX.png diseñados a mano según colores-niveles.md
// =============================================================================

const LEVELS = [
    {
        id: 'nivel_01',
        nombre: 'La Siesta Interrumpida',
        descripcion: 'Un nivel sencillo para empezar. Usa la cama elástica para superar el agujero.',
        tipo: 'procedural', // 'png' cuando el fichero esté diseñado; 'procedural' = LevelGenerator
        png: 'assets/levels/nivel_01.png',
        generatorParams: { // Parámetros de respaldo si tipo = 'procedural'
            numRatones: 5,
            numGatos: 1,
            numPatatas: 3,
            porcentajeSuelo: 65,
            numAgujeros: 1,
            numPlataformas: 0
        },
        ratones: 5,
        intervaloSalida: 1200,
        condicion: {
            ratonesSalvados: 3,
            conPatata: 2
        },
        umbralCaidaSegura: 3,
        objetosDisponibles: {
            camaElastica: 2,
            dispensadorKits: 1,
            afiladorUnas: 0,
            pelota: 1,
            microfono: 1,
            patasExtra: 2
        }
  },

    {
        id: 'nivel_02',
        nombre: 'Escalada Extrema (Para Bebés)',
        descripcion: 'Plataformas a diferentes alturas. Usa los kits de escalada para subir.',
        tipo: 'procedural',
        png: 'assets/levels/nivel_02.png',
        generatorParams: {
            numRatones: 6,
            numGatos: 2,
            numPatatas: 4,
            porcentajeSuelo: 45,
            numAgujeros: 2,
            numPlataformas: 3
        },
        ratones: 6,
        intervaloSalida: 1000,
        condicion: {
            ratonesSalvados: 4,
            conPatata: 3
        },
        umbralCaidaSegura: 3,
        objetosDisponibles: {
            camaElastica: 0,
            dispensadorKits: 3,
            afiladorUnas: 0,
            pelota: 1,
            microfono: 1,
            patasExtra: 0
        }
  },

    {
        id: 'nivel_03',
        nombre: 'El Gran Queso',
        descripcion: 'El nivel definitivo. Gatos por todas partes y pingüinos que no paran.',
        tipo: 'procedural',
        png: 'assets/levels/nivel_03.png',
        generatorParams: {
            numRatones: 8,
            numGatos: 3,
            numPatatas: 5,
            porcentajeSuelo: 55,
            numAgujeros: 3,
            numPlataformas: 2
        },
        ratones: 8,
        intervaloSalida: 800,
        condicion: {
            ratonesSalvados: 5,
            conPatata: 4
        },
        umbralCaidaSegura: 3,
        objetosDisponibles: {
            camaElastica: 2,
            dispensadorKits: 2,
            afiladorUnas: 1,
            pelota: 1,
            microfono: 2,
            patasExtra: 2
        }
  }
];

window.LEVELS = LEVELS;