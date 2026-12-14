export const rooms = {
  prologue: { name: 'Prologue', parent: null, exits: ['upstairs', 'kitchen', 'mainHall'] },

  upstairs: { name: 'Upstairs', parent: 'prologue', exits: ['bedroom', 'balcony'] },
  bedroom: { name: 'Bedroom', parent: 'upstairs', exits: [] },
  balcony: { name: 'Balcony', parent: 'upstairs', exits: [] },

  kitchen: { name: 'Kitchen', parent: 'prologue', exits: ['backyard'] },
  backyard: { name: 'Backyard', parent: 'kitchen', exits: [] },

  mainHall: { name: 'Main Hall', parent: 'prologue', exits: ['basement', 'diningRoom', 'livingRoom'] },
  basement: { name: 'Basement', parent: 'mainHall', exits: [] },
  diningRoom: { name: 'Dining Room', parent: 'mainHall', exits: [] },
  livingRoom: { name: 'Living Room', parent: 'mainHall', exits: [] },
}
