export interface Line { who: 'Nova' | 'Vera' | 'Lyra'; text: string }

export const INTRO: Line[][] = [
  [
    { who: 'Vera', text: 'Nova, la costa quedó tomada. Los guardias responden a Lyra.' },
    { who: 'Nova', text: '¿Y dónde se esconde?' },
    { who: 'Vera', text: 'Más allá del muelle. Distraelos con tu Charm y después golpeá.' },
  ],
  [
    { who: 'Vera', text: 'Cuidado, los brutos aguantan tres golpes.' },
    { who: 'Nova', text: 'Entonces les guiño tres veces más fuerte.' },
  ],
  [
    { who: 'Lyra', text: 'Así que vos sos la agente que me desarma a los guardias.' },
    { who: 'Nova', text: 'Vine por la ciudad. Devolvela.' },
    { who: 'Lyra', text: 'Primero vas a tener que pasar por mi capitán.' },
  ],
];

export const ENDING: Line[] = [
  { who: 'Lyra', text: 'Ganaste esta ronda, Nova. Todavía queda la torre de cristal.' },
  { who: 'Vera', text: 'La playa es nuestra. Buen trabajo.' },
  { who: 'Nova', text: 'Descanso cinco minutos y vamos por la torre.' },
];
