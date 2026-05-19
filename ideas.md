Cosas en el juego:
- Gatos bebé.
  - Tiran cosas.
  - Saltan y se caen de cara, a veces.
  - Maulliditos de bebé.
  - Muerden ratones bebé (cómicamente).
    - Los ratoncitos mordidos se quedan llorando en el sitio indefinidamente.
  - Están sentaditos en un sitio la mayoría del tiempo, pero de vez en cuando andan lentamente y también intentan saltar, cayéndose de cara (a veces). Pero siempre en su zona.
- Ratones bebé.
  - Correr.
  - Excavar.
  - Comer patatas fritas de queso de rulo de cabra y cebolla caramelizada.
  - Pueden contar chistes.
  - Hacen ruiditos de ratoncito bebé.
  - Pueden escalar paredes, pero como son bebés necesitan un kit de escalada.
  - Tienen que llevar las patatas fritas a un sitio sin que les muerdan los gatitos.
  - Son muy pobrecitos
- Patatas fritas de queso de rulo de cabra y cebolla caramelizada.
  - Están muy ricas.
  - Son las favoritas de los ratones.
- Pájaros (específicamente, pingüinos, que son pájaros, pero como no vuelan pues llevarán jetpacks).
  - Llevan jetpack y gafas de sol.
  - No son amigos ni de los gatos ni de los ratones, odian a todos por igual.
  - Aparecen cuando quieren (en intérvalos de entre 15 y 30 segundos) para molestar al gato o ratón que pille mas cerca.
    - Lo que hacen para molestarlos es cogerlos y llevárselos volando a otra parte. Luego se van por donde han venido.
  - Algunos son punkies.
  - Les gustan los chistes y si hay alguien contando uno, van a escucharlo.

- Objetivos:
  - Ayudar a los ratones bebé a llegar a su madriguera con su mamá.
  - Los ratoncitos tienen que conseguir patatas fritas, porque si llegan sin ellas a la madriguera su mami se pone triste.
  - Los ratoncitos deben evitar a los gatos y a los pingüinos.
    - Para los pingüinos, pueden contar chistes.
    - Para los gatos, deben evitar acercarse.

Escenario:
  - Hay suelo pero tiene zonas sin suelo.
    - Todo el suelo es modificable.
  - Hay una pared de fondo, de adorno, que siempre será escalable con kits de escalada.

- Mecánicas: Es un juego estilo Lemmings.
  - Se vé lateralmente.
  - Se empieza con una cantidad de cada objeto.
    - Algunos objetos que desaparecen, como el micrófono, o la pelota si se cae al infinito, se pueden volver a utilizar pero tienen cooldown.
  - Se pueden colocar los objetos siguiendo unas reglas que tengan sentido (la cama elástica va en el suelo, la pelota va donde sea y cae, etc).
  - Los ratoncitos que se caigan desde demasiado alto se hacen daño y se quedan llorando indefinidamente.

- Objetos colocables:
  - Camas elásticas: Harán saltar a los ratoncitos y a otros objetos hasta la misma altura con la que cayeron, manteniendo el movimiento lateral. Si no tienen movimiento lateral, los ratoncitos se bajarán tras el primer rebote y andarán en una dirección aleatoria. Los objetos nunca dejarán de botar.
  - Dispensador de kits de escalada: Los ratoncitos pueden cogerlos y la próxima vez que vayan a caerse, escalarán hasta el suelo mas próximo en la dirección en la que andaban.
  - Afilador de uñas: El ratoncito que lo coja excavará un agujero directamente hacia abajo hasta que se termine el suelo.
  - Pelota:
    - Rodará cuesta abajo.
    - Si hay un gato cerca tratará de darle y la lanzará.
    - Si golpea a un ratoncito, cambia la dirección del ratoncito. Si está quieta pueden roerla y atravesarla.
  - Micrófono y taburete: El ratoncito que lo use cuenta chistes durante unos segundos, luego se queda clausurado y se desmonta, pudiendo volverse a colocar tras un tiempo.
  - Patatas fritas: Cuando un ratoncito la toca, se la carga a la espalda para llevarla a su casita.

- Objetos del escenario:
  - Inicio: Zona de siesta, donde aparecen los ratones porque estaban durmiendo ahí.
  - Madriguera: Donde está su mamá y a donde tienen que llevar las patatas. Los que entren ya se quedan.

Niveles:
  - Los niveles se diseñan a mano (con paint mismamente, sin editor ingame) pero para probar la jugabilidad, hay varios niveles básicos que se generan proceduralmente según parámetros (cantidad de gatos, cantidad de agujeros, porcentaje de escenario sólido, etc).
  - El color de los pixels determina el tipo de terreno u objeto.
    - Para los objetos, una vez detectado el pixel de su color, se marca como objeto todos los pixels conectados y se coloca en el centro.