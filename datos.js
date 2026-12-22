// Todo el texto y el catálogo de piezas. Para añadir contenido basta con sumar líneas a estas listas.
(function (raiz) {
  'use strict';
  const D = {
    LUGAR: {
      cueva: {
        vista: ['La luz apenas entra tres pasos; después, la piedra se la traga.', 'El techo baja y sube como el paladar de una bestia dormida.', 'Vetas pálidas cruzan las paredes y brillan cuando alguien mueve la antorcha.', 'El suelo baja en escalones que nadie talló.', 'La cueva se abre de golpe: la voz se pierde antes de tocar el fondo.', 'Raíces negras cuelgan del techo y rozan los hombros al pasar.', 'Las paredes están pulidas a la altura de la cintura, como si algo se frotara ahí cada noche.'],
        sonido: ['Una gota cae, espera, y vuelve a caer.', 'El eco devuelve los pasos con un instante de más.', 'Algo pequeño corre entre las piedras y se detiene cuando ustedes se detienen.', 'El viento entra por una grieta y suena casi como una palabra.', 'Muy abajo, la roca cruje como madera vieja.'],
        olor: ['Huele a tierra mojada y a metal.', 'El aire es frío y sabe a sal.', 'Un olor dulce y rancio viene del fondo.', 'Huele a humo viejo: alguien hizo fuego aquí hace días.', 'El aire está quieto, tibio, como un aliento.'],
        detalle: ['En la pared hay marcas de uñas; van hacia adentro.', 'Una bota sola descansa sobre una roca, todavía seca.', 'Alguien apiló siete piedras con mucho cuidado.', 'Hay huellas que entran. Ninguna sale.', 'Unos hongos azules se apagan cuando alguien habla.', 'Un hilo rojo está atado a una estalagmita y se pierde en la oscuridad.']
      },
      calabozo: {
        vista: ['Los pasillos son tan estrechos que los hombros rozan la piedra.', 'Las rejas están abiertas, dobladas desde dentro.', 'Una sola antorcha arde, y nadie recuerda haberla encendido.', 'Los bloques encajan tan bien que no cabe una hoja de cuchillo entre ellos.', 'Cadenas sin dueño cuelgan a distintas alturas.'],
        sonido: ['Una cadena se balancea sin que haya viento.', 'Alguien tararea al otro lado del muro y calla.', 'Las ratas corren todas en la misma dirección.', 'Una puerta se cierra lejos, despacio.'],
        olor: ['Huele a óxido y a paja podrida.', 'Huele a cera recién apagada.', 'El aire está encerrado desde hace años.', 'Hay un olor a pan, absurdo aquí abajo.'],
        detalle: ['En la pared hay cientos de rayas; la última está fresca.', 'Un plato con comida todavía humea en el suelo.', 'Alguien grabó un mapa en la piedra y luego lo tachó.', 'Una llave cuelga justo fuera del alcance de una celda.', 'Un nombre se repite en todos los muros.']
      },
      salon: {
        vista: ['Los estandartes cuelgan inmóviles, y uno está al revés.', 'Las columnas suben hasta una oscuridad donde se mueven alas.', 'La alfombra está gastada en el centro, menos en un punto que todos evitaron pisar.', 'Los vitrales pintan el suelo de rojo y azul.', 'La mesa está puesta para más invitados de los que caben.'],
        sonido: ['Cada paso suena como si hubiera otro detrás.', 'Una copa rueda y se detiene sola.', 'Se oye música, muy tenue, de una fiesta que ya terminó.', 'El fuego chisporrotea al ritmo de una respiración.'],
        olor: ['Huele a incienso y a vino derramado.', 'Huele a flores que llevan días muertas.', 'Hay olor a cera, polvo y perfume caro.', 'Huele a carne asada, pero no hay cocina cerca.'],
        detalle: ['Los ojos de un retrato fueron recortados con cuidado.', 'Hay un guante blanco sobre el suelo, con la palma manchada.', 'Un trono vacío tiene el cojín todavía hundido.', 'En una silla alguien talló: «no brindes».', 'Todas las velas arden a la misma altura exacta.']
      },
      dormitorio: {
        vista: ['La cama está hecha con precisión militar; todo lo demás está revuelto.', 'Las cortinas están cosidas entre sí para que no entre la luz.', 'Un espejo cubierto con una sábana ocupa media pared.', 'Hay ropa de tres tallas distintas en el mismo armario.', 'La luna entra por la ventana y se detiene al pie de la cama.'],
        sonido: ['Las tablas crujen un segundo después de cada paso.', 'Dentro del armario algo se acomoda.', 'Un reloj suena, pero no se ve ninguno.', 'Alguien camina en el piso de arriba. No hay piso de arriba.'],
        olor: ['Huele a lavanda y a medicina.', 'Huele a papel quemado.', 'Las sábanas huelen a mar.', 'Hay olor a vela recién soplada.'],
        detalle: ['Bajo la almohada asoma la esquina de una carta.', 'La cerradura está del lado equivocado de la puerta.', 'Una muñeca mira hacia la pared.', 'Hay un diario abierto; la tinta aún no se seca.', 'Alguien contó monedas sobre la mesa y olvidó una.']
      },
      patio: {
        vista: ['Los muros proyectan una sombra que parte el patio en dos.', 'La hierba crece entre las losas, menos en un círculo perfecto.', 'Las almenas están vacías, pero hay lanzas apoyadas en ellas.', 'Un carro volcado dejó un rastro de grano que nadie recogió.'],
        sonido: ['Una polea chirría con el viento.', 'Los cuervos callan todos a la vez.', 'Detrás del portón alguien arrastra algo pesado.', 'Una campana suena una vez y no termina.'],
        olor: ['Huele a establo y a lluvia próxima.', 'Huele a hierro caliente de una forja cercana.', 'Llega olor a sopa desde alguna ventana.', 'Hay humo, y no es de leña.'],
        detalle: ['Un caballo ensillado espera sin jinete.', 'Hay una flecha clavada en la puerta, con una cinta.', 'Alguien dibujó un rostro con tiza en el suelo.', 'La cuerda del pozo está cortada.', 'Una ventana se cierra justo cuando ustedes miran.']
      },
      bosque: {
        vista: ['Los árboles crecen tan juntos que el cielo es un rumor.', 'La niebla llega a las rodillas y no se mueve.', 'El camino se divide y ambos lados parecen iguales.', 'La luz cae en columnas verdes, llenas de polvo.'],
        sonido: ['Los pájaros imitan algo que suena a risa.', 'Una rama se rompe a la izquierda. Luego otra, más cerca.', 'Los grillos se apagan por zonas, como si algo avanzara.', 'El viento mueve las copas, pero abajo no se siente.'],
        olor: ['Huele a resina y a tierra removida.', 'Huele a flores que no son de esta estación.', 'Hay olor a animal mojado.', 'El aire huele a tormenta.'],
        detalle: ['Un listón rojo cuelga de cada tercer árbol.', 'Hay un zapato de niño en el centro del camino.', 'Un tronco tiene una puerta tallada, sin pomo.', 'Las ramas rotas están a tres metros de altura.', 'Alguien dejó una taza de té, aún tibia.']
      }
    },
    COSA: {
      agua: ['El agua es negra y está demasiado quieta.', 'El agua cubre hasta las pantorrillas y está helada.', 'En el agua se refleja una luz que no está arriba.'],
      altar: ['El altar tiene un surco oscuro que baja hasta el suelo.', 'Sobre el altar hay ofrendas de hoy.', 'El altar está tibio al tacto.'],
      fuego: ['El fuego arde bajo, con las llamas inclinadas hacia ustedes.', 'Alguien alimentó el fuego hace muy poco.'],
      columna: ['Una de las columnas está partida y aun así sostiene el techo.', 'Las columnas dejan franjas de sombra donde cabe una persona.'],
      trono: ['El trono mira hacia la entrada, como si esperara.', 'El trono tiene marcas de dientes en un brazo.'],
      cofre: ['Un cofre descansa a la vista, demasiado a la vista.', 'El polvo alrededor del cofre está intacto.'],
      barril: ['Uno de los barriles gotea algo espeso.', 'Los barriles tienen un sello que nadie del lugar usa.'],
      mesa: ['Las mesas fueron empujadas para formar una barrera.', 'Sobre una mesa hay una partida de cartas sin terminar.'],
      estanteria: ['Falta un solo libro en los estantes, y el hueco no tiene polvo.', 'Los libros están ordenados al revés, con el lomo hacia la pared.'],
      cama: ['Una de las camas todavía está tibia.', 'Alguien duerme bajo las mantas, o eso parece.'],
      escombro: ['Los escombros cayeron hace poco: el polvo sigue en el aire.', 'Entre los escombros asoma una mano de piedra.'],
      roca: ['Las rocas parecen colocadas, no caídas.'], arbol: ['Un árbol torcido no tiene una sola hoja.'],
      estalagmita: ['Las estalagmitas se alzan como una fila de centinelas.'], pozo: ['Del pozo sube aire caliente.']
    },
    RAZA: {
      humano: { n: 'Humano', f: 'Humana', piel: ['#c99a78', '#a06f4c', '#5e3b27'] }, elfo: { n: 'Elfo', f: 'Elfa', piel: ['#d2ab8c', '#b58763', '#7d7391'] },
      enano: { n: 'Enano', f: 'Enana', piel: ['#bd8563', '#955f41'] }, mediano: { n: 'Mediano', f: 'Mediana', piel: ['#c79470', '#8a5a3b'] },
      orco: { n: 'Orco', f: 'Orca', piel: ['#75804f', '#5b7062'] }, tiefling: { n: 'Tiefling', f: 'Tiefling', piel: ['#96463c', '#6d4a78', '#4d5c80'] }
    },
    PELO: ['Rapado', 'Corto', 'Largo', 'Trenza', 'Cresta', 'Rizado'],
    TINTE: ['#1f1916', '#4a2e1c', '#7d4522', '#a88850', '#b9b5aa', '#5c1f22', '#4a4d55'],
    TOCADO: ['Nada', 'Capucha', 'Casco', 'Sombrero', 'Diadema'],
    ROPA: ['#2c3f52', '#6b211c', '#3b4a30', '#46324f', '#75552a', '#2c2c2f', '#523724'],
    ARMA: ['Nada', 'Daga', 'Bastón', 'Espada', 'Arco', 'Hacha'],
    NOMBRE: {
      m: ['Bruno', 'Teo', 'Osvaldo', 'Ciro', 'Matías', 'Fermín', 'Galo', 'Isidro', 'Lázaro', 'Néstor', 'Rogelio', 'Silvano', 'Ulises', 'Valerio', 'Anselmo', 'Darío', 'Eloy', 'Hernán', 'Joaco', 'Tobías'],
      f: ['Alba', 'Brígida', 'Celia', 'Dalia', 'Elvira', 'Fátima', 'Greta', 'Inés', 'Jacinta', 'Leonor', 'Marcela', 'Nadia', 'Olivia', 'Petra', 'Renata', 'Sabina', 'Tamar', 'Úrsula', 'Vera', 'Yolanda']
    },
    APODO: { m: ['el Tuerto', 'el Callado', 'el Zurdo', 'el Cojo', 'Tres Dedos'], f: ['la Tuerta', 'la Callada', 'la Zurda', 'la Coja', 'Tres Dedos'] },
    APELLIDO: ['Piedrahonda', 'Valverde', 'Cuervo', 'Montenegro', 'del Molino', 'Salobre', 'Espino', 'Luna', 'Ferro', 'Quebranta'],
    OFICIO: [['herrero', 'herrera'], ['posadero', 'posadera'], ['guardia', 'guardia'], ['sepulturero', 'sepulturera'], ['curandero', 'curandera'], ['mercader', 'mercader'], ['bardo', 'barda'], ['cazador', 'cazadora'], ['escribano', 'escribana'], ['cocinero', 'cocinera'], ['contrabandista', 'contrabandista'], ['monje', 'monja'], ['noble en desgracia', 'noble en desgracia'], ['veterano de guerra', 'veterana de guerra'], ['cartógrafo', 'cartógrafa'], ['carcelero', 'carcelera'], ['ladrón', 'ladrona'], ['minero', 'minera']],
    PNJ: {
      haciendo: ['Limpia un anillo con la manga y lo esconde al verlos.', 'Cuenta monedas en voz baja y pierde la cuenta.', 'Discute con alguien que no está.', 'Cose una herida propia, sin quejarse.', 'Intenta abrir una caja y finge que es suya.', 'Lee una carta, la dobla, la vuelve a abrir.', 'Da de comer a un perro que no deja de gruñir.', 'Borra algo del suelo con el pie.', 'Afila un cuchillo que ya está afilado.', 'Come de pie, mirando la puerta.', 'Ensaya una disculpa frente a la pared.', 'Carga un bulto demasiado pesado y rechaza ayuda.', 'Tira los dados a solas y sonríe con cada resultado.', 'Dibuja el rostro de alguien que no recuerda bien.'],
      quiere: ['Que se vayan antes del anochecer.', 'Que alguien entregue un paquete sin hacer preguntas.', 'Encontrar a su hermano, que entró y no salió.', 'Recuperar un objeto que perdió apostando.', 'Que le crean, por una vez.', 'Comprar su salida de este lugar.', 'Que un nombre concreto no se vuelva a mencionar.', 'Compañía para una noche: no quiere dormir a solas.', 'Vengarse de alguien que también lo aprecia.', 'Saber si el grupo trabaja para quien teme.', 'Terminar lo que empezó hace diez años.', 'Que alguien más tome la decisión.'],
      oculta: ['Fue quien abrió la puerta aquella noche.', 'Ya había visto a uno de ustedes, en un sueño.', 'Trabaja para el enemigo, pero solo por miedo.', 'El objeto que buscan lo vendió ayer.', 'No es quien dice ser; tomó el nombre de un muerto.', 'Tiene una enfermedad sin cura y nadie lo sabe.', 'Escribe a alguien poderoso cada semana.', 'Sabe la salida, y sabe lo que cuesta.', 'Dejó atrás a su compañero para salvarse.', 'Tiene la llave colgada al cuello.', 'Debe una vida, y se la van a cobrar pronto.', 'Le gusta más el monstruo que la gente del pueblo.'],
      voz: ['Habla bajito y obliga a acercarse.', 'Responde siempre con otra pregunta.', 'Deja las frases a medias.', 'Usa refranes que se inventa.', 'Repite la última palabra que le dicen.', 'Habla rapidísimo y luego pide perdón.', 'Se ríe antes de decir algo triste.', 'Hace pausas larguísimas y no parpadea.', 'Trata a todos de usted, incluso a los perros.', 'Mira la boca, nunca los ojos.', 'Habla de sí en tercera persona.', 'Suspira antes de cada «sí».'],
      reaccion: ['Los trata como si ya les debiera dinero.', 'Se fija primero en sus armas y después en sus caras.', 'Elige a uno del grupo y solo le habla a él.', 'Finge que los estaba esperando.', 'Baja la voz y mira detrás de ustedes.', 'Les ofrece asiento, pero no el que está junto a la puerta.'],
      reaccionElfo: ['Baja la mirada: en su infancia le dijeron que mirar a un elfo trae mala suerte.', 'Pregunta cuántos años tienen y no se cree la respuesta.', 'Cree que todos los elfos se conocen y pregunta por uno.', 'Les habla en un élfico terrible, con mucho orgullo.', 'Hace cuentas: los elfos viven mucho y pueden recordar lo que nadie más recuerda.'],
      frase: ['«Llegan tarde. O demasiado temprano, depende.»', '«Yo no vi nada, y lo vi muy bien.»', '«Si preguntan por mí, digan que estaba triste.»', '«Eso no se compra. Pero hagan una oferta.»', '«La última persona que me ayudó sigue ahí abajo.»', '«No es una amenaza. Es un pronóstico.»', '«¿Ustedes también la oyen, o solo yo?»', '«Aquí las puertas se cierran por educación.»', '«Tengo una regla, y hoy la voy a romper.»', '«Confíen en mí. No, mejor no.»']
    },
    VINCULO: ['Le debe un favor a {otro}.', 'No se habla con {otro} desde hace años.', 'Creció con {otro}.', 'Sospecha que {otro} le robó.', 'Está protegiendo a {otro}.', 'Le escribe cartas a {otro} y no las envía.'],
    MEMORIA: [
      { id: 'ayuda', b: 'Ayuda', d: 1, t: 'El grupo le ayudó.', luego: 'Les avisa de un peligro sin que pregunten.' },
      { id: 'vida', b: 'Perdón', d: 2, t: 'El grupo le perdonó la vida.', luego: 'Aparece cuando más lo necesitan, y no sabe explicar por qué.' },
      { id: 'pago', b: 'Buen pago', d: 1, t: 'El grupo le pagó bien.', luego: 'Les guarda la mejor información, por un poco más.' },
      { id: 'mentira', b: 'Mentira', d: -1, t: 'El grupo le mintió.', luego: 'Repite la mentira en voz alta frente a otros, para probarlos.' },
      { id: 'amenaza', b: 'Amenaza', d: -2, t: 'El grupo le amenazó.', luego: 'Ya no llega sin compañía.' },
      { id: 'robo', b: 'Robo', d: -2, t: 'El grupo le robó.', luego: 'Describe sus caras a quien quiera pagar.' }
    ],
    ACTITUD: { '-2': 'Hostil', '-1': 'Desconfía', 0: 'Neutral', 1: 'Amable', 2: 'Leal' },
    IMPRO: {
      giro: ['{pnj} aparece y pide que se detengan: el enemigo es de su familia.', 'Lo que buscan ya no está. En su lugar hay una nota dirigida a uno de ustedes.', 'Uno de los enemigos se rinde y ofrece un trato mejor que la recompensa.', '{pnj} lleva puesto el objeto que creían perdido.', 'Alguien cierra la salida de {lugar} desde fuera.', 'El enemigo los llama por su nombre, y se equivoca solo en uno.', 'Quien les encargó la misión llega en persona, con mucha prisa.', 'Encuentran un retrato suyo, pintado hace cien años.', '{pnj} confiesa algo pequeño para tapar algo enorme.', 'Otro grupo llega con la misma misión y el mismo contrato.'],
      obstaculo: ['El suelo cede: quien esté en el centro de {lugar} cae a un nivel inferior.', 'La única luz se apaga y algo se mueve antes de que vuelva.', 'Un rehén está justo en la línea de tiro.', 'Empieza a entrar agua en {lugar}. En tres rondas llegará a la cintura.', 'La puerta solo abre desde los dos lados a la vez.', 'Un ruido fuerte atrae a algo más grande que todos los presentes.', 'El humo llena {lugar}: nadie ve a más de dos casillas.', 'El puente aguanta el peso de una persona, no de dos.', 'La cerradura exige un secreto dicho en voz alta.', 'Una alarma mágica repite cada palabra que dicen, a gritos.'],
      encuentro: ['{pnj} huye de alguien y se esconde detrás de ustedes.', 'Un guardia aburrido les ofrece pasar si ganan una apuesta.', 'Una criatura herida bloquea el paso y no quiere pelear.', '{pnj} vende algo que les robaron la semana pasada.', 'Dos enemigos discuten entre sí y piden al grupo que decida quién tiene razón.', 'Un espíritu cree que ustedes son sus invitados y sirve la cena.', '{pnj} está a punto de hacer una estupidez muy valiente.', 'Un niño conoce {lugar} mejor que nadie y cobra en dulces.', 'Un mensajero trae una carta para alguien que murió hoy.', 'Un cazador sigue el mismo rastro y no quiere compartir la presa.'],
      pista: ['Una marca en la pared coincide con el anillo de {pnj}.', 'El cadáver tiene en la mano un botón que no es de su ropa.', 'Un mapa de {lugar} muestra una habitación que no existe.', '{pnj} sabe un detalle que nadie le contó.', 'Las huellas cambian de tamaño a mitad del camino.', 'Una canción popular describe exactamente lo que acaba de pasar.', 'La fecha de la carta es de mañana.', 'Alguien limpió la sangre, pero solo la de un lado.', 'El sello de cera es del mismo color que las velas del enemigo.', 'Un perro reconoce a quien juraba no haber estado aquí.'],
      consecuencia: ['Lo que hicieron ya se cuenta en la taberna, y {pnj} lo cuenta mal.', 'Alguien que ayudaron deja un regalo, y una deuda.', 'El precio de todo sube: el pueblo tiene miedo.', '{pnj} ocupa el lugar de quien cayó.', 'Hay carteles con sus caras. Uno se parece demasiado.', 'Un enemigo que dejaron ir vuelve, y pide ayuda.', 'La puerta que abrieron sigue abierta.', 'Un sacerdote les pide que juren que no fueron ustedes.', 'El arma que tomaron empieza a susurrar un nombre.', '{pnj} pagó por algo que hicieron ustedes.'],
      reaccion: ['{pnj} se ríe, y luego nota que hablan en serio.', '{pnj} dice que sí demasiado rápido.', '{pnj} pide hablar a solas con quien menos ha hablado.', '{pnj} se ofende, pero no se va.', '{pnj} ofrece la mitad de lo que piden y un secreto.', '{pnj} mira la puerta, traga saliva y cambia de tema.', '{pnj} llora sin hacer ruido y sigue trabajando.', '{pnj} les pide que lo repitan delante de un testigo.', '{pnj} acepta, con una condición ridícula que cumple al pie de la letra.', '{pnj} les devuelve la pregunta.']
    },
    IMPRO_N: { giro: 'Un giro', obstaculo: 'Un obstáculo', encuentro: 'Un encuentro', pista: 'Una pista', consecuencia: 'Una consecuencia', reaccion: 'Cómo reacciona' },
    // Condiciones y acciones resumidas del SRD 5.2.1
    ESTADOS: {
      Escondido: 'Cuenta como Invisible mientras siga oculto. Se acaba si ataca, hace ruido, lanza un conjuro con voz o lo encuentran.',
      Derribado: 'Solo puede arrastrarse (cuesta el doble) o gastar media velocidad en levantarse. Ataca con desventaja. Contra él: ventaja a 5 pies, desventaja desde más lejos.',
      Agarrado: 'Velocidad 0. Desventaja al atacar a quien no lo agarra.', Apresado: 'Velocidad 0. Lo atacan con ventaja y él ataca con desventaja. Desventaja en salvaciones de Destreza.',
      Asustado: 'Desventaja en pruebas y ataques mientras vea lo que teme. No puede acercarse por voluntad propia.', Hechizado: 'No puede atacar ni dañar a quien lo hechizó, que tiene ventaja al tratar con él.',
      Envenenado: 'Desventaja en ataques y pruebas.', Cegado: 'No ve. Lo atacan con ventaja y él ataca con desventaja.', Ensordecido: 'No oye y falla las pruebas que lo requieran.',
      Invisible: 'Lo atacan con desventaja y él ataca con ventaja, salvo contra quien pueda verlo.', Incapacitado: 'Sin acción, acción adicional ni reacción. Pierde la concentración y no puede hablar.',
      Aturdido: 'Incapacitado. Falla salvaciones de Fuerza y Destreza. Lo atacan con ventaja.', Paralizado: 'Incapacitado y velocidad 0. Falla salvaciones de Fuerza y Destreza. Lo atacan con ventaja; a 5 pies, todo golpe es crítico.',
      Petrificado: 'Incapacitado y velocidad 0. Falla salvaciones de Fuerza y Destreza. Lo atacan con ventaja, pero resiste todo el daño.', Inconsciente: 'Incapacitado, derribado y velocidad 0. Falla salvaciones de Fuerza y Destreza. Lo atacan con ventaja; a 5 pies, todo golpe es crítico.'
    },
    ACCIONES: [
      ['Atacar', 'Un ataque con arma o sin armas. Puedes sacar o guardar un arma como parte del ataque.'], ['Correr', 'Ganas movimiento extra igual a tu velocidad este turno.'], ['Destrabarse', 'Tu movimiento no provoca ataques de oportunidad este turno.'],
      ['Esquivar', 'Hasta tu próximo turno te atacan con desventaja si ves al atacante, y tienes ventaja en salvaciones de Destreza.'], ['Ayudar', 'Das ventaja a un aliado en una prueba, o en su ataque contra un enemigo a 5 pies de ti.'],
      ['Esconderse', 'Destreza (Sigilo) CD 15, tras cobertura de tres cuartos o total, o muy a oscuras, y sin que te vea un enemigo.'], ['Magia', 'Lanzas un conjuro o usas un objeto mágico. Solo un espacio de conjuro por turno.'], ['Preparar', 'Eliges qué harás y qué lo dispara; lo haces con tu reacción.'],
      ['Buscar', 'Prueba de Sabiduría para notar algo.'], ['Estudiar', 'Prueba de Inteligencia para recordar o deducir algo.'], ['Influir', 'Intentas convencer, engañar o intimidar.'], ['Utilizar', 'Usas un objeto que requiere una acción. El primero sencillo del turno es gratis.']
    ],
    CAR: { fue: ['Fuerza', 'Empujar, romper, trepar'], des: ['Destreza', 'Esquivar, colarte, apuntar'], con: ['Constitución', 'Aguantar daño y veneno'], int: ['Inteligencia', 'Recordar y deducir'], sab: ['Sabiduría', 'Notar y leer a la gente'], car: ['Carisma', 'Convencer, mentir, imponerte'] },
    HAB: [
      ['acr', 'Acrobacias', 'des', 'Mantener el equilibrio o hacer piruetas'], ['arc', 'Arcanos', 'int', 'Saber de magia y otros planos'], ['atl', 'Atletismo', 'fue', 'Saltar lejos, nadar o romper algo'], ['eng', 'Engaño', 'car', 'Mentir o llevar bien un disfraz'],
      ['his', 'Historia', 'int', 'Recordar sucesos, pueblos y culturas'], ['itp', 'Interpretación', 'car', 'Actuar, contar, cantar o bailar'], ['itm', 'Intimidación', 'car', 'Imponerte con miedo o respeto'], ['inv', 'Investigación', 'int', 'Deducir cómo funciona algo'],
      ['jue', 'Juego de manos', 'des', 'Robar un bolsillo o esconder un objeto'], ['med', 'Medicina', 'sab', 'Saber qué enferma o mató a alguien'], ['nat', 'Naturaleza', 'int', 'Saber de plantas, animales y clima'], ['per', 'Percepción', 'sab', 'Notar lo que otros pasan por alto'],
      ['psp', 'Perspicacia', 'sab', 'Leer el ánimo y las intenciones'], ['prs', 'Persuasión', 'car', 'Convencer con honestidad'], ['rel', 'Religión', 'int', 'Saber de dioses, ritos y símbolos'], ['sig', 'Sigilo', 'des', 'Moverte sin que te noten'],
      ['sup', 'Supervivencia', 'sab', 'Rastrear, orientarte y encontrar comida'], ['ani', 'Trato con animales', 'sab', 'Calmar o guiar a un animal']
    ],
    CUESTA: { acc: 'Acción', adi: 'Acción adicional', rea: 'Reacción', pas: 'Siempre activa' },
    ROL: [['quiere', 'Lo que quiero', 'Encontrar a quien me traicionó'], ['teme', 'Lo que temo', 'Que descubran quién fui'], ['gesto', 'Un gesto mío', 'Giro una moneda cuando miento'], ['lazo', 'A quién cuido', 'Le debo la vida a otro del grupo']],
    // Vida fija por nivel, sin contar Constitución
    VIDA_NIVEL: [['barbar', 7], ['guerrer', 6], ['palad', 6], ['explorador', 6], ['ranger', 6], ['bardo', 5], ['clerig', 5], ['druida', 5], ['monje', 5], ['picar', 5], ['bruj', 5], ['hechicer', 4], ['mago', 4]],
    // Lo que hay que elegir al llegar a cada nivel
    ELIGE: {
      picar: { 3: 'Elige tu subclase.', 6: 'Elige dos habilidades más con pericia.', dote: [4, 8, 10, 12, 16], sub: [9, 13, 17] },
      bruj: { 3: 'Elige tu subclase.', dote: [4, 8, 12, 16], sub: [6, 10, 14] }
    },
    // Brujo, por nivel: invocaciones, trucos, conjuros preparados, espacios y nivel de los espacios
    PACTO: [[1, 2, 2, 1, 1], [3, 2, 3, 2, 1], [3, 2, 4, 2, 2], [3, 3, 5, 2, 2], [5, 3, 6, 2, 3], [5, 3, 7, 2, 3], [6, 3, 8, 2, 4], [6, 3, 9, 2, 4], [7, 3, 10, 2, 5], [7, 4, 10, 2, 5], [7, 4, 11, 3, 5], [8, 4, 11, 3, 5], [8, 4, 12, 3, 5], [8, 4, 12, 3, 5], [9, 4, 13, 3, 5], [9, 4, 13, 3, 5], [9, 4, 14, 4, 5], [10, 4, 14, 4, 5], [10, 4, 15, 4, 5], [10, 4, 15, 4, 5]],
    // [texto que identifica la clase, nombre, rasgos: nivel, nombre, costo, explicación]
    CLASE: [
      ['picar', 'Pícaro', [
        [1, 'Ataque furtivo', 'pas', 'Una vez por turno haces daño extra al acertar con un arma sutil o a distancia. Necesitas ventaja, o un aliado a 5 pies del objetivo y no tener desventaja.', n => `Tiras ${Math.ceil(n / 2)}d6 extra.`],
        [1, 'Pericia', 'pas', 'Tu competencia cuenta doble en las habilidades que elegiste.'],
        [2, 'Acción astuta', 'adi', 'Corres, te destrabas o te escondes sin gastar tu acción.'],
        [3, 'Puntería firme', 'adi', 'Ventaja en tu próximo ataque del turno. Solo si no te has movido, y después tu velocidad es 0.'],
        [5, 'Golpe astuto', 'pas', 'Cambias dados de tu ataque furtivo por un efecto: envenenar, derribar o retirarte.'],
        [5, 'Esquiva asombrosa', 'rea', 'Reduces a la mitad el daño de un golpe de un atacante que ves.'],
        [7, 'Evasión', 'pas', 'Si una salvación de Destreza te haría recibir la mitad del daño, no recibes nada al lograrla y solo la mitad al fallarla. No funciona si estás incapacitado.'],
        [7, 'Talento fiable', 'pas', 'En pruebas con una habilidad en la que eres competente, un 9 o menos en el d20 cuenta como 10.'],
        [11, 'Golpe astuto mejorado', 'pas', 'Puedes usar dos efectos de Golpe astuto a la vez, pagando los dados de cada uno.'],
        [14, 'Golpes arteros', 'pas', 'Golpe astuto suma efectos nuevos: aturdir a medias (2d6), cegar (3d6) o dejar inconsciente (6d6).'],
        [15, 'Mente escurridiza', 'pas', 'Eres competente en salvaciones de Sabiduría y Carisma.'],
        [18, 'Elusivo', 'pas', 'Nadie tiene ventaja al atacarte, salvo que estés incapacitado.'],
        [20, 'Golpe de suerte', 'pas', 'Si fallas una tirada de d20, puedes convertirla en 20. Vuelve con un descanso corto o largo.']]],
      ['bruj', 'Brujo', [
        [1, 'Magia de pacto', 'pas', 'Tus espacios de conjuro vuelven con un descanso corto o largo.', n => n < 2 ? 'Tienes 1 espacio.' : n < 11 ? 'Tienes 2 espacios.' : n < 17 ? 'Tienes 3 espacios.' : 'Tienes 4 espacios.'],
        [1, 'Invocaciones sobrenaturales', 'pas', 'Saberes prohibidos que cambian lo que puedes hacer. Apunta los tuyos en Mis habilidades.'],
        [2, 'Astucia mágica', 'pas', 'Con un rito de 1 minuto recuperas hasta la mitad de tus espacios. Una vez por descanso largo.', n => n > 19 ? 'Ahora los recuperas todos.' : ''],
        [9, 'Contactar con tu patrón', 'pas', 'Hablas directo con él mediante Contactar con otro plano, sin gastar espacio y sin fallar la salvación. Una vez por descanso largo.'],
        [11, 'Arcano místico', 'pas', 'Lanzas un conjuro de nivel alto sin gastar espacio, una vez por descanso largo.', n => `Tienes uno de nivel 6${n > 12 ? ', uno de 7' : ''}${n > 14 ? ', uno de 8' : ''}${n > 16 ? ', uno de 9' : ''}.`]]]
    ]
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = D; else raiz.D = D;
})(typeof self !== 'undefined' ? self : this);
