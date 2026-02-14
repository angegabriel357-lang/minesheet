
import React, { useState, useEffect, useMemo } from 'react';
import { MinecraftItem } from './types';
import { parseMinecraftItems } from './services/geminiService';
import { 
  Trash2, 
  Plus, 
  CheckCircle, 
  XCircle, 
  Search, 
  Eraser, 
  FileText,
  Loader2,
  Pickaxe,
  ChevronUp,
  ChevronDown,
  RefreshCw
} from 'lucide-react';

type SortField = 'name' | 'quantity' | 'completed';
type SortDirection = 'asc' | 'desc';

// Updated to the highly reliable 1.20.1 rendered assets
const ASSET_SOURCES = [
  "https://raw.githubusercontent.com/mcrpc/minecraft-assets/master/rendered/1.20.1/",
  "https://raw.githubusercontent.com/InventivetalentDev/minecraft-assets/1.20.1/assets/minecraft/textures/item/",
  "https://raw.githubusercontent.com/InventivetalentDev/minecraft-assets/1.20.1/assets/minecraft/textures/block/",
  "https://raw.githubusercontent.com/PrismarineJS/minecraft-assets/master/data/1.20.1/items/"
];
const GRASS_FALLBACK = "https://raw.githubusercontent.com/PrismarineJS/minecraft-assets/master/data/1.20.1/items/grass_block.png";

const App: React.FC = () => {
  const [items, setItems] = useState<MinecraftItem[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [filter, setFilter] = useState('');
  const [sortConfig, setSortConfig] = useState<{ field: SortField; direction: SortDirection }>({
    field: 'name',
    direction: 'asc'
  });

  useEffect(() => {
    const saved = localStorage.getItem('mineshort-items');
    if (saved) {
      try { setItems(JSON.parse(saved)); } catch (e) { console.error(e); }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('mineshort-items', JSON.stringify(items));
  }, [items]);

  const handleParse = async () => {
    if (!inputValue.trim()) return;
    setIsLoading(true);
    try {
      const result = await parseMinecraftItems(inputValue);
      const newItems: MinecraftItem[] = result.items.map(item => ({
        id: Math.random().toString(36).substr(2, 9),
        name: item.name,
        quantity: item.quantity,
        technicalId: item.technicalId.toLowerCase().trim().replace(/\s+/g, '_'),
        completed: false
      }));
      setItems(prev => [...prev, ...newItems]);
      setInputValue('');
    } catch (error) {
      console.error(error);
      alert("Creeper blew up the connection! Try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleItem = (id: string) => {
    setItems(prev => prev.map(item => item.id === id ? { ...item, completed: !item.completed } : item));
  };

  const deleteItem = (id: string) => setItems(prev => prev.filter(item => item.id !== id));
  const clearAll = () => { if (confirm("Clear inventory?")) setItems([]); };

  const toggleSort = (field: SortField) => {
    setSortConfig(prev => ({
      field,
      direction: prev.field === field && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const sortedAndFilteredItems = useMemo(() => {
    const filtered = items.filter(item => item.name.toLowerCase().includes(filter.toLowerCase()));
    return [...filtered].sort((a, b) => {
      let comp = 0;
      if (sortConfig.field === 'name') comp = a.name.localeCompare(b.name);
      else if (sortConfig.field === 'quantity') comp = a.quantity - b.quantity;
      else if (sortConfig.field === 'completed') comp = (a.completed === b.completed) ? 0 : a.completed ? 1 : -1;
      return sortConfig.direction === 'asc' ? comp : -comp;
    });
  }, [items, filter, sortConfig]);

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortConfig.field !== field) return <ChevronUp className="w-4 h-4 opacity-10" />;
    return sortConfig.direction === 'asc' ? <ChevronUp className="w-4 h-4 text-green-400" /> : <ChevronDown className="w-4 h-4 text-green-400" />;
  };

  /**
   * Enhanced image error handler that cycles through all available asset sources.
   */
  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>, techId: string) => {
    const target = e.target as HTMLImageElement;
    const currentSrc = target.src;
    
    // Find the current source index
    const currentIndex = ASSET_SOURCES.findIndex(source => currentSrc.startsWith(source));
    
    if (currentIndex !== -1 && currentIndex < ASSET_SOURCES.length - 1) {
      // Try the next source in the list
      target.src = `${ASSET_SOURCES[currentIndex + 1]}${techId}.png`;
    } else if (!currentSrc.includes('grass_block.png')) {
      // Last resort: Grass block
      target.src = GRASS_FALLBACK;
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8 space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-green-700 mc-container shadow-xl">
            <Pickaxe className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-white drop-shadow-[2px_2px_0px_rgba(0,0,0,1)] tracking-widest uppercase">MineSheet</h1>
            <p className="text-gray-400 font-sans text-xs tracking-widest uppercase opacity-75">1.20.1 Resource Tracker</p>
          </div>
        </div>
        <div className="bg-[#333] px-6 py-3 mc-container flex items-center gap-4 border-4 border-white/10">
          <div className="text-center">
            <span className="block text-[10px] text-gray-400 uppercase font-bold">Progress</span>
            <span className="text-green-400 font-mono text-2xl drop-shadow-sm">
              {items.filter(i => i.completed).length} / {items.length}
            </span>
          </div>
        </div>
      </header>

      <section className="mc-container p-6 space-y-4 shadow-2xl relative overflow-hidden">
        {/* Decorative corner */}
        <div className="absolute top-0 right-0 w-16 h-16 bg-white/5 -rotate-45 translate-x-8 -translate-y-8" />
        
        <h2 className="text-lg text-gray-800 flex items-center gap-2 font-bold uppercase tracking-tight">
          <FileText className="w-4 h-4" /> Log Inventory Request
        </h2>
        <div className="flex flex-col sm:flex-row gap-3">
          <textarea
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Input: 26 oak logs and 35 iron doors"
            className="flex-1 mc-slot p-4 text-black focus:outline-none placeholder:text-gray-500 font-sans min-h-[100px] text-sm shadow-inner"
          />
          <button
            onClick={handleParse}
            disabled={isLoading || !inputValue.trim()}
            className="mc-btn mc-btn-primary px-8 py-4 flex flex-col items-center justify-center gap-1 text-white font-bold disabled:opacity-50 min-w-[140px]"
          >
            {isLoading ? <RefreshCw className="animate-spin w-5 h-5" /> : <Plus className="w-5 h-5" />}
            <span className="text-[10px] uppercase mt-1">Add Items</span>
          </button>
        </div>
      </section>

      <section className="mc-container p-6 space-y-4 shadow-2xl">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b-2 border-black/10 pb-4">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
            <input
              type="text"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Search items..."
              className="w-full mc-slot pl-10 pr-4 py-2 text-black focus:outline-none text-sm font-sans"
            />
          </div>
          <button onClick={clearAll} className="mc-btn mc-btn-danger px-4 py-2 text-white text-[10px] font-bold uppercase shadow-md">
            Discard All
          </button>
        </div>

        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full border-separate border-spacing-y-2">
            <thead>
              <tr className="text-gray-800 uppercase text-[9px] tracking-widest select-none font-bold">
                <th className="px-4 py-2 text-left w-12">Slot</th>
                <th className="px-4 py-2 text-left w-16">Icon</th>
                <th className="px-4 py-2 text-left cursor-pointer group" onClick={() => toggleSort('name')}>
                  <div className="flex items-center gap-2 group-hover:text-black">Item <SortIcon field="name" /></div>
                </th>
                <th className="px-4 py-2 text-center cursor-pointer group w-24" onClick={() => toggleSort('quantity')}>
                  <div className="flex items-center justify-center gap-2 group-hover:text-black">Qty <SortIcon field="quantity" /></div>
                </th>
                <th className="px-4 py-2 text-center cursor-pointer group w-24" onClick={() => toggleSort('completed')}>
                  <div className="flex items-center justify-center gap-2 group-hover:text-black">Done <SortIcon field="completed" /></div>
                </th>
                <th className="px-4 py-2 text-right w-12"></th>
              </tr>
            </thead>
            <tbody>
              {sortedAndFilteredItems.map((item, index) => (
                <tr key={item.id} className={`group transition-all ${item.completed ? 'opacity-40' : ''}`}>
                  <td className="px-4 py-2">
                    <div className="mc-slot w-8 h-8 flex items-center justify-center text-gray-800 bg-[#8b8b8b] text-[10px] font-mono shadow-sm">
                      {index + 1}
                    </div>
                  </td>
                  <td className="px-4 py-2">
                    <div className="mc-slot w-14 h-14 flex items-center justify-center bg-[#8b8b8b] relative overflow-hidden shadow-inner group-hover:border-white transition-colors">
                      <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, #000 1px, transparent 1px)', backgroundSize: '4px 4px' }} />
                      <img 
                        src={`${ASSET_SOURCES[0]}${item.technicalId}.png`} 
                        alt={item.name} 
                        loading="lazy"
                        className="w-12 h-12 object-contain image-render-pixel relative z-10 p-1"
                        onError={(e) => handleImageError(e, item.technicalId)}
                      />
                    </div>
                  </td>
                  <td className="px-4 py-2 font-sans text-lg text-white">
                    <span className={item.completed ? 'line-through text-gray-500 italic' : ''}>{item.name}</span>
                    <span className="block text-[8px] text-gray-500 font-mono mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      minecraft:{item.technicalId}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-center">
                    <span className="bg-[#444] px-3 py-1 mc-container border-2 text-white font-mono text-xs shadow-lg inline-block min-w-[44px]">
                      {item.quantity}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-center">
                    <button onClick={() => toggleItem(item.id)} className={`transition-all active:scale-75 ${item.completed ? 'text-green-500' : 'text-gray-500 hover:text-white'}`}>
                      {item.completed ? <CheckCircle className="w-9 h-9 drop-shadow-lg" /> : <XCircle className="w-9 h-9" />}
                    </button>
                  </td>
                  <td className="px-4 py-2 text-right">
                    <button onClick={() => deleteItem(item.id)} className="text-gray-700 hover:text-red-500 p-2 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {sortedAndFilteredItems.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-24 text-center text-gray-600 font-sans italic text-sm">
                    No resources tracked. The chest is empty.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <footer className="text-center text-gray-600 text-[10px] font-sans pb-10 opacity-60 space-y-1">
        <p className="uppercase tracking-widest font-bold">1.20.1 Asset Pipeline Active</p>
        <p>NOT AN OFFICIAL MINECRAFT PRODUCT. NOT APPROVED BY OR ASSOCIATED WITH MOJANG.</p>
      </footer>

      <style>{`
        .image-render-pixel {
          image-rendering: pixelated;
          image-rendering: -moz-crisp-edges;
          image-rendering: crisp-edges;
        }
      `}</style>
    </div>
  );
};

export default App;
