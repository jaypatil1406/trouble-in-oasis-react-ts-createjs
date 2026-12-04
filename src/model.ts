export type Part = 1 | 2;

export interface Item {
  id: string;
  label: string;
  file: string;
  part: 0 | Part;
  target?: readonly [number, number, number];
  flip?: boolean;
}

export const items: Item[] = [
  {
    id: 'snow',
    label: 'Snow',
    file: 'Snow.png',
    part: 0,
  },
  {
    id: 'clownfish',
    label: 'Clownfish',
    file: 'Clown_fish.png',
    part: 0,
  },
  {
    id: 'tree',
    label: 'Ghaf tree',
    file: 'Ghaf_tree.png',
    part: 2,
    target: [1200, 170, 600],
  },
  {
    id: 'penguin',
    label: 'Penguin',
    file: 'Penguin.png',
    part: 0,
  },
  {
    id: 'elephant',
    label: 'Elephant',
    file: 'Elephant.png',
    part: 0,
  },
  {
    id: 'oasis',
    label: 'Oasis',
    file: 'Oasis.png',
    part: 1,
    target: [885, 570, 810],
  },
  {
    id: 'fox',
    label: 'Fox',
    file: 'Fox_2.png',
    part: 2,
    target: [805, 560, 190],
    flip: true,
  },
  {
    id: 'rocks',
    label: 'Rocks',
    file: 'Rock_01.png',
    part: 1,
    target: [1450, 700, 230],
  },
  {
    id: 'sand',
    label: 'Sand',
    file: 'Sand.png',
    part: 1,
    target: [750, 700, 215],
  },
  {
    id: 'mud',
    label: 'Mud',
    file: 'Mud.png',
    part: 0,
  },
  {
    id: 'waves',
    label: 'Ocean waves',
    file: 'Ocean_wave.png',
    part: 0,
  },
  {
    id: 'ice',
    label: 'Ice surface',
    file: 'Ice_surface.png',
    part: 0,
  },
  {
    id: 'oryx',
    label: 'Oryx',
    file: 'Orynx.png',
    part: 2,
    target: [1610, 500, 200],
  },
  {
    id: 'lizard',
    label: 'Lizard',
    file: 'Lizard.png',
    part: 2,
    target: [1490, 750, 145],
  },
  {
    id: 'grass',
    label: 'Desert grasses',
    file: 'Food.png',
    part: 2,
    target: [1090, 490, 145],
  },
  {
    id: 'pine',
    label: 'Pine tree',
    file: 'Pine_tree.png',
    part: 0,
  },
];

export const asset = (file: string) => {
  return `./assets/images/${encodeURIComponent(file)}`;
};

export interface Game {
  part: Part;

  placed: string[];

  phase: 'start' | 'play' | 'waiting' | 'complete';

  notice: string;

  serial: number;

  round: number;
}

export const initial: Game = {
  part: 1,
  placed: [],
  phase: 'start',
  notice: '',
  serial: 0,
  round: 0,
};

export function rejection(
  state: Game,
  item: Item
): string {
  if (item.part !== state.part) {
    return 'Try another object';
  }

  if (
    item.id === 'rocks' &&
    !state.placed.includes('oasis')
  ) {
    return 'Place the oasis first';
  }

  return '';
}

export type Action =
  | {
      type:
        | 'start'
        | 'reset'
        | 'advance'
        | 'complete'
        | 'clear';
    }
  | {
      type: 'drop';
      item: Item;
    };

export function reducer(
  state: Game,
  action: Action
): Game {
  switch (action.type) {
    case 'start':
      return {
        ...state,
        phase: 'play',
      };

    case 'reset':
      return {
        ...initial,
        phase: 'play',
        round: state.round + 1,
      };

    case 'advance':
      return {
        ...state,
        part: 2,
        phase: 'play',
      };

    case 'complete':
      return {
        ...state,
        phase: 'complete',
      };

    case 'clear':
      return {
        ...state,
        notice: '',
      };

    case 'drop': {
      if (
        state.phase !== 'play' ||
        state.placed.includes(action.item.id)
      ) {
        return state;
      }

      const error = rejection(state, action.item);

      if (error) {
        return {
          ...state,
          notice: error,
          serial: state.serial + 1,
        };
      }

      const placed = [
        ...state.placed,
        action.item.id,
      ];

      const requiredItems = items.filter(
        (item) => item.part === state.part
      );

      const isComplete = requiredItems.every(
        (item) => placed.includes(item.id)
      );

      return {
        ...state,
        placed,
        notice: 'Well done!',
        serial: state.serial + 1,
        phase: isComplete ? 'waiting' : 'play',
      };
    }
  }
}
