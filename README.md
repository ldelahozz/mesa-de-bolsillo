# Mesa de bolsillo

## [▶ Abrir la app](https://ldelahozz.github.io/mesa-de-bolsillo/)

Apoyo visual para jugar D&D en persona. El DM lleva terrenos, turnos y PNJ; cada jugador consulta su personaje en su celular.

- Aquí está el código. Para jugar, usa el enlace de arriba; no hay que instalar nada.
- Es una página estática: también sirve desde cualquier servidor web.
- `index.html` se genera: edita `base.html` y los `.js`, y corre `node armar.js` y `node pruebas.js`.
- Los celulares se conectan directo entre ellos (PeerJS, licencia MIT). Si no pueden, los datos pasan cifrados por servidores públicos de mensajes MQTT.
- Letras Alegreya, Alegreya Sans y Grenze Gotisch, con licencia SIL Open Font 1.1.
- Las partidas se guardan en el celular del DM. No se suben a este repositorio.
- Los jugadores entran con un código y se conectan directo al celular del DM (PeerJS).
- Pruebas: `node pruebas.js`

## Licencia de las reglas

This work includes material from the System Reference Document 5.2.1 ("SRD 5.2.1") by Wizards of the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2.1 is licensed under the Creative Commons Attribution 4.0 International License, available at https://creativecommons.org/licenses/by/4.0/legalcode.

Las reglas están resumidas y traducidas al español. Proyecto de fans, sin relación con Wizards of the Coast.
