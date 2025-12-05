import React, { useState } from 'react';
import { X, Folder, FileText, Image, Film, Music, Download, ChevronRight, Home, ArrowLeft } from 'lucide-react';
import { StorageProviderType } from '../types';

interface FileBrowserProps {
  providerId: StorageProviderType;
  providerName: string;
  onClose: () => void;
}

interface FileItem {
  id: string;
  name: string;
  type: 'folder' | 'image' | 'document' | 'video' | 'audio';
  size: string;
  date: string;
}

const mockFileSystem: Record<string, FileItem[]> = {
  root: [
    { id: '1', name: 'Marketing Assets', type: 'folder', size: '-', date: '2023-10-24' },
    { id: '2', name: 'Campaign Reports', type: 'folder', size: '-', date: '2023-10-20' },
    { id: '3', name: 'brand_guidelines.pdf', type: 'document', size: '4.2 MB', date: '2023-09-15' },
    { id: '4', name: 'logo_pack.zip', type: 'document', size: '12 MB', date: '2023-09-10' },
  ],
  'Marketing Assets': [
    { id: '11', name: 'Q4 Social Media', type: 'folder', size: '-', date: '2023-10-22' },
    { id: '12', name: 'banner_hero.png', type: 'image', size: '2.1 MB', date: '2023-10-21' },
    { id: '13', name: 'promo_video_v2.mp4', type: 'video', size: '45 MB', date: '2023-10-18' },
  ],
  'Campaign Reports': [
    { id: '21', name: 'October_Analytics.xlsx', type: 'document', size: '1.5 MB', date: '2023-11-01' },
    { id: '22', name: 'Competitor_Analysis.docx', type: 'document', size: '800 KB', date: '2023-10-25' },
  ],
  'Q4 Social Media': [
     { id: '111', name: 'instagram_story_1.jpg', type: 'image', size: '1.2 MB', date: '2023-10-22' },
     { id: '112', name: 'facebook_post_copy.txt', type: 'document', size: '4 KB', date: '2023-10-22' },
  ]
};

const FileBrowser: React.FC<FileBrowserProps> = ({ providerId, providerName, onClose }) => {
  const [currentPath, setCurrentPath] = useState<string[]>([]);
  
  const currentFolderContents = (() => {
      if (currentPath.length === 0) return mockFileSystem['root'];
      const currentFolderName = currentPath[currentPath.length - 1];
      return mockFileSystem[currentFolderName] || [];
  })();

  const handleNavigate = (folderName: string) => {
    setCurrentPath([...currentPath, folderName]);
  };

  const handleNavigateUp = () => {
    setCurrentPath(currentPath.slice(0, -1));
  };

  const getIcon = (type: string) => {
      switch(type) {
          case 'folder': return <Folder className="w-5 h-5 text-indigo-400 fill-indigo-400/20" />;
          case 'image': return <Image className="w-5 h-5 text-emerald-400" />;
          case 'video': return <Film className="w-5 h-5 text-rose-400" />;
          case 'audio': return <Music className="w-5 h-5 text-amber-400" />;
          default: return <FileText className="w-5 h-5 text-slate-400" />;
      }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#1e293b] w-full max-w-4xl rounded-2xl shadow-2xl border border-white/10 overflow-hidden flex flex-col h-[80vh] animate-slide-up">
        {/* Header */}
        <div className="p-4 border-b border-white/10 flex justify-between items-center bg-[#0f172a]">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-400">
               <Folder className="w-5 h-5" />
             </div>
             <div>
                <h3 className="text-lg font-bold text-white">{providerName} File Browser</h3>
                <p className="text-xs text-slate-400">Manage your cloud assets directly.</p>
             </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-lg text-slate-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toolbar & Breadcrumbs */}
        <div className="p-4 border-b border-white/5 flex items-center gap-4 bg-[#020617]/30">
           <button 
             onClick={handleNavigateUp} 
             disabled={currentPath.length === 0}
             className="p-2 rounded-lg border border-white/5 hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-slate-300"
           >
             <ArrowLeft className="w-4 h-4" />
           </button>
           
           <div className="flex items-center gap-2 text-sm text-slate-400 bg-black/20 px-3 py-2 rounded-lg border border-white/5 flex-1">
              <Home className="w-4 h-4 text-indigo-400 cursor-pointer hover:text-white" onClick={() => setCurrentPath([])} />
              {currentPath.length > 0 && <ChevronRight className="w-4 h-4 text-slate-600" />}
              {currentPath.map((folder, idx) => (
                  <React.Fragment key={idx}>
                      <span 
                        className={`cursor-pointer hover:text-white ${idx === currentPath.length - 1 ? 'text-white font-medium' : ''}`}
                        onClick={() => setCurrentPath(currentPath.slice(0, idx + 1))}
                      >
                          {folder}
                      </span>
                      {idx < currentPath.length - 1 && <ChevronRight className="w-4 h-4 text-slate-600" />}
                  </React.Fragment>
              ))}
           </div>
        </div>

        {/* File List */}
        <div className="flex-1 overflow-y-auto p-2 custom-scrollbar bg-[#020617]/40">
            {currentFolderContents.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-500">
                    <Folder className="w-16 h-16 mb-4 opacity-20" />
                    <p>This folder is empty</p>
                </div>
            ) : (
                <table className="w-full text-left border-collapse">
                    <thead className="text-xs font-semibold text-slate-500 uppercase bg-white/5 sticky top-0 backdrop-blur-md z-10">
                        <tr>
                            <th className="px-4 py-3 rounded-l-lg">Name</th>
                            <th className="px-4 py-3">Size</th>
                            <th className="px-4 py-3">Modified</th>
                            <th className="px-4 py-3 rounded-r-lg text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="text-sm">
                        {currentFolderContents.map((file) => (
                            <tr 
                              key={file.id} 
                              className="group hover:bg-white/5 border-b border-white/5 last:border-0 transition-colors cursor-pointer"
                              onClick={() => file.type === 'folder' && handleNavigate(file.name)}
                            >
                                <td className="px-4 py-3 flex items-center gap-3 text-slate-200 group-hover:text-white">
                                    {getIcon(file.type)}
                                    {file.name}
                                </td>
                                <td className="px-4 py-3 text-slate-500 font-mono text-xs">{file.size}</td>
                                <td className="px-4 py-3 text-slate-500">{file.date}</td>
                                <td className="px-4 py-3 text-right">
                                    {file.type !== 'folder' && (
                                        <button 
                                          onClick={(e) => e.stopPropagation()}
                                          className="p-1.5 hover:bg-indigo-500/20 text-slate-500 hover:text-indigo-400 rounded-lg transition-colors" 
                                          title="Download"
                                        >
                                            <Download className="w-4 h-4" />
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
        
        {/* Footer */}
        <div className="p-3 border-t border-white/10 bg-[#0f172a] text-xs text-slate-500 flex justify-between items-center">
            <span>{currentFolderContents.length} items</span>
            <span>{providerName} Connected</span>
        </div>
      </div>
    </div>
  );
};

export default FileBrowser;