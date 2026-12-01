import React, { useState } from 'react';
import { Image as ImageIcon, Video, Trash2, X, Plus } from 'lucide-react';
import { EngagementBlock, MediaAsset } from '../types/engagement';

interface EngagementBlockEditorProps {
  block: EngagementBlock;
  onUpdateBlock: (updated: EngagementBlock) => void;
}

export default function EngagementBlockEditor({ block, onUpdateBlock }: EngagementBlockEditorProps) {
  const [showMediaModal, setShowMediaModal] = useState<MediaAsset['type'] | null>(null);
  const [mediaUrlInput, setMediaUrlInput] = useState('');

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onUpdateBlock({ ...block, text_content: e.target.value });
  };

  const handleAddMedia = (type: MediaAsset['type']) => {
    if (!mediaUrlInput.trim()) return;
    onUpdateBlock({
      ...block,
      media: {
        type,
        url: mediaUrlInput.trim()
      }
    });
    setMediaUrlInput('');
    setShowMediaModal(null);
  };

  const handleRemoveMedia = () => {
    onUpdateBlock({ ...block, media: null });
  };

  return (
    <div className="bg-white rounded-2xl border border-[#DEE3D8] p-6 sm:p-8 shadow-[0_1px_2px_rgba(16,38,31,0.04)] flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <label className="text-sm font-semibold text-[#10261F]">Teks Naratif (Suku Penyu)</label>
        <textarea
          value={block.text_content}
          onChange={handleTextChange}
          placeholder="Tuliskan penceritaan di sini..."
          className="w-full min-h-[120px] p-4 rounded-xl bg-[#F7F8F4] border border-[#DEE3D8] focus:border-[#133E30] focus:ring-2 focus:ring-[#133E30]/15 outline-none transition-colors resize-y text-[#10261F]"
        />
        {block.text_content.length < 5 && (
          <p className="text-xs text-rose-700 font-medium">Sila masukkan sekurang-kurangnya 5 aksara.</p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-semibold text-[#10261F]">Media Sokongan</label>

        {!block.media ? (
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setShowMediaModal('IMAGE')}
              className="flex items-center gap-2 px-5 py-3 bg-[#EDF4F0] text-[#133E30] hover:bg-[#E1ECE6] font-semibold rounded-xl border border-[#D4E2DA] transition-colors whitespace-nowrap"
            >
              <ImageIcon className="w-4 h-4" /> Masukkan Imej
            </button>
            <button
              onClick={() => setShowMediaModal('VIDEO')}
              className="flex items-center gap-2 px-5 py-3 bg-amber-50 text-[#B45309] hover:bg-amber-100 font-semibold rounded-xl border border-amber-200 transition-colors whitespace-nowrap"
            >
              <Video className="w-4 h-4" /> Masukkan Video (10s)
            </button>
          </div>
        ) : (
          <div className="relative w-full max-w-2xl aspect-video rounded-2xl overflow-hidden border border-[#DEE3D8] group bg-[#10261F] flex items-center justify-center">
            {block.media.type === 'VIDEO' ? (
              <video 
                src={block.media.url} 
                controls 
                className="w-full h-full object-contain"
              />
            ) : (
              <img 
                src={block.media.url} 
                alt="Media Preview" 
                className="w-full h-full object-contain"
              />
            )}
            
            {/* Overlay Delete Button */}
            <div className="absolute inset-0 bg-[#10261F]/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <button
                onClick={handleRemoveMedia}
                className="flex items-center gap-2 px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl shadow-sm transition-colors"
              >
                <Trash2 className="w-4 h-4" /> Buang Media
              </button>
            </div>
            
            <div className="absolute top-3 left-3 px-2.5 py-1 bg-[#133E30]/90 text-white text-xs font-semibold rounded-lg tracking-wide">
              {block.media.type}
            </div>
          </div>
        )}
      </div>

      {/* Inline Modal for URL Input */}
      {showMediaModal && (
        <div className="p-5 bg-[#F7F8F4] border border-[#DEE3D8] rounded-2xl flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <h4 className="font-semibold text-[#10261F] flex items-center gap-2 text-sm">
              {showMediaModal === 'VIDEO' ? <Video className="w-4 h-4 text-[#B45309]" /> : <ImageIcon className="w-4 h-4 text-[#133E30]" />}
              Masukkan URL {showMediaModal === 'VIDEO' ? 'Video' : 'Imej'}
            </h4>
            <button onClick={() => setShowMediaModal(null)} className="p-1.5 text-[#586D65] hover:text-[#10261F] rounded-lg hover:bg-white transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>
          
          <div className="flex gap-2">
            <input
              type="url"
              value={mediaUrlInput}
              onChange={(e) => setMediaUrlInput(e.target.value)}
              placeholder="https://contoh.com/media.mp4"
              className="flex-1 px-4 py-2.5 rounded-xl bg-white border border-[#DEE3D8] focus:border-[#133E30] focus:ring-2 focus:ring-[#133E30]/15 outline-none text-[#10261F]"
            />
            <button
              onClick={() => handleAddMedia(showMediaModal)}
              disabled={!mediaUrlInput.trim()}
              className="px-6 bg-[#133E30] text-white font-semibold rounded-xl hover:bg-[#1A5240] disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
            >
              Simpan
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
