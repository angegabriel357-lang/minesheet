
export interface MinecraftItem {
  id: string;
  name: string;
  quantity: number;
  completed: boolean;
  technicalId: string; // The Minecraft internal name (e.g. 'oak_log')
  category?: string;
}

export interface ParseResult {
  items: Array<{
    name: string;
    quantity: number;
    technicalId: string;
  }>;
}
