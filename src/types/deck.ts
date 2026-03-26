export type Tier = 'S' | 'A' | 'B' | 'C' | 'D' | 'C/B' | 'B/C';

export interface WishlistCard {
  id: string;
  name: string;
  scryfallId?: string;
  imageUrl?: string;
  price?: string;
  addedDate: string;
  notes?: string;
}

export interface PlaytestNote {
  id: string;
  date: string;
  note: string;
}

export interface GameLogEntry {
  id: string;
  date: string;
  result: 'win' | 'loss';
  opponents: string[];
  notes?: string;
}

export interface DeckChangelog {
  id: string;
  date: string;
  cardsIn: string[];
  cardsOut: string[];
  notes?: string;
}

export interface Deck {
  id: string;
  commanderName: string;
  commanderFullName?: string; // official MTG name from Moxfield
  tier: Tier;
  themes: string[];
  moxfieldUrl: string;
  moxfieldLastUpdated: string; // ISO date
  paperLastUpdated: string; // ISO date
  lastPlayed?: string; // ISO date - linked from Google Sheets
  edhrSlug?: string; // e.g. "lier-disciple-of-the-drowned"
  wishlist: WishlistCard[];
  playtestNotes: PlaytestNote[];
  gameLog: GameLogEntry[];
  changelog: DeckChangelog[];
  isWantToBuild: boolean;
  createdAt: string;
}

export interface MtgSet {
  code: string;
  name: string;
  released_at: string;
  set_type: string;
  icon_svg_uri: string;
}

export interface ScryfallCard {
  id: string;
  name: string;
  image_uris?: {
    small: string;
    normal: string;
    large: string;
    art_crop: string;
  };
  card_faces?: Array<{
    image_uris?: {
      small: string;
      normal: string;
      large: string;
      art_crop: string;
    };
  }>;
  prices?: {
    usd?: string;
    usd_foil?: string;
  };
  scryfall_uri: string;
  mana_cost?: string;
  type_line?: string;
  oracle_text?: string;
  set_name?: string;
}

export interface MatchupData {
  opponentCommander: string;
  gamesPlayed: number;
  wins: number;
  losses: number;
}

export interface DeckStats {
  deckId: string;
  totalGames: number;
  wins: number;
  losses: number;
  winRate: number;
  matchups: MatchupData[];
}

export interface GoogleSheetsConfig {
  sheetId: string;
  apiKey?: string;
  sheetName?: string;
}

export interface AppSettings {
  googleSheetsConfig?: GoogleSheetsConfig;
}
