// Les jeux d'arène : tout se passe sur la TV, dix joueurs au plus, les autres parient.
exports.ARENAS = [
  { id: 'sumo', name: 'Sumo', icon: '🥊', desc: 'Pousse les autres hors du ring' },
  { id: 'light', name: 'Feu rouge, feu vert', icon: '🔴', desc: 'Avance, mais ne bouge plus au rouge' },
  { id: 'tron', name: 'Tron', icon: '🏍️', desc: 'Enferme les autres avec ta traînée' },
  { id: 'heli', name: 'Combat aérien', icon: '🚁', desc: 'Bataille d’hélicoptères' },
  { id: 'hill', name: 'Roi de la colline', icon: '👑', desc: 'Reste seul dans la zone dorée' },
  { id: 'zombie', name: 'Nuit des squelettes', icon: '💀', desc: 'Survis aux vagues de squelettes' },
  { id: 'derby', name: 'Destruction derby', icon: '🚗', desc: 'Détruis les autres voitures' },
  { id: 'fall', name: 'Course folle', icon: '🏃', desc: 'Obstacles et plateformes mobiles' },
  { id: 'ice', name: 'Sol fragile', icon: '🧊', desc: 'Les cases tombent sous tes pieds' },
  { id: 'lava', name: 'Le sol est en lave', icon: '🌋', desc: 'Saute de plateforme en plateforme' },
  { id: 'foot', name: 'Foot turbo', icon: '⚽', desc: 'Deux équipes, des voitures, un ballon' },
  { id: 'snakes', name: 'Snake royale', icon: '🐍', desc: 'Grandis et piège les autres serpents' },
  { id: 'archer', name: 'Guerre des archers', icon: '🏹', desc: 'Combat à l’arc dans une arène' },
].map(a => ({ ...a, arena: true }));
exports.ARENA_MAX = 10;
