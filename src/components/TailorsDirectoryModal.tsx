import React, { useState } from 'react';
import { UserProfile } from '../types';
import {
  Users,
  Scissors,
  CheckCircle2,
  Clock,
  Phone,
  Briefcase,
  Star,
  Plus,
  Search,
  X,
  Sparkles,
  Award,
} from 'lucide-react';

interface TailorsDirectoryModalProps {
  isOpen: boolean;
  tailors: UserProfile[];
  onClose: () => void;
  onAssignWorkToTailor: (tailorName: string) => void;
}

export const TailorsDirectoryModal: React.FC<TailorsDirectoryModalProps> = ({
  isOpen,
  tailors,
  onClose,
  onAssignWorkToTailor,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpeciality, setSelectedSpeciality] = useState<string>('all');

  if (!isOpen) return null;

  const onlyTailors = tailors.filter((t) => t.role === 'tailor');

  // Extract all unique specialities for filtering
  const allSpecialities = Array.from(
    new Set(onlyTailors.flatMap((t) => t.specialities || []))
  );

  const filteredTailors = onlyTailors.filter((t) => {
    const matchesSearch =
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.bio && t.bio.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (t.phone && t.phone.includes(searchQuery));

    const matchesSpeciality =
      selectedSpeciality === 'all' ||
      (t.specialities && t.specialities.includes(selectedSpeciality));

    return matchesSearch && matchesSpeciality;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white rounded-xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden my-auto flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between shrink-0 border-b border-slate-800">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center font-bold text-white shadow-2xs">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-white">
                Tailor Specialists & Craftsmen Directory
              </h2>
              <p className="text-[10px] text-slate-400">
                View registered specialists, their embroidery/blouse skills, and active work orders
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search & Speciality Filter Bar */}
        <div className="bg-slate-50 p-3 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shrink-0">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search specialists by name, skills..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:ring-1 focus:ring-blue-500 outline-none text-slate-800"
            />
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-xs font-semibold text-slate-500">Speciality:</span>
            <select
              value={selectedSpeciality}
              onChange={(e) => setSelectedSpeciality(e.target.value)}
              className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white text-slate-700 focus:ring-1 focus:ring-blue-500 outline-none max-w-[200px]"
            >
              <option value="all">All Specialities ({allSpecialities.length})</option>
              {allSpecialities.map((spec) => (
                <option key={spec} value={spec}>
                  {spec}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Tailors List */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-3.5">
          {filteredTailors.length === 0 ? (
            <div className="p-8 text-center bg-slate-50 rounded-xl border border-slate-200">
              <Scissors className="w-8 h-8 mx-auto text-slate-400 mb-2 opacity-50" />
              <p className="text-xs font-bold text-slate-700">No matching tailor specialists found</p>
              <p className="text-[10px] text-slate-400 mt-1">
                Other workers can join anytime using the "Join as Specialist" registration tab.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredTailors.map((tailor) => {
                return (
                  <div
                    key={tailor.id}
                    className="bg-white rounded-xl p-3.5 border border-slate-200 shadow-2xs hover:border-slate-300 hover:shadow-xs transition-all flex flex-col justify-between space-y-3"
                  >
                    <div>
                      {/* Top Bar: Name, Avatar & Experience */}
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-2.5">
                          <div className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold text-sm text-white ${tailor.avatarBg || 'bg-indigo-600'} shadow-2xs`}>
                            {tailor.name[0]}
                          </div>
                          <div>
                            <div className="flex items-center space-x-1.5">
                              <h3 className="font-bold text-sm text-slate-900 leading-none">
                                {tailor.name}
                              </h3>
                              {tailor.experienceYears && (
                                <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-amber-50 text-amber-800 border border-amber-200">
                                  {tailor.experienceYears}y exp
                                </span>
                              )}
                            </div>
                            {tailor.phone && (
                              <p className="text-[10px] text-slate-500 mt-0.5 flex items-center">
                                <Phone className="w-2.5 h-2.5 mr-1 text-slate-400" />
                                {tailor.phone}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Active Workload Indicator */}
                        <div className="text-right">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                            (tailor.activeOrdersCount || 0) > 0
                              ? 'bg-blue-50 text-blue-700 border-blue-200'
                              : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          }`}>
                            {(tailor.activeOrdersCount || 0)} active
                          </span>
                        </div>
                      </div>

                      {/* Bio */}
                      {tailor.bio && (
                        <p className="text-[11px] text-slate-600 mt-2 leading-relaxed line-clamp-2 italic">
                          "{tailor.bio}"
                        </p>
                      )}

                      {/* Specialities Chips */}
                      <div className="mt-2.5">
                        <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                          Craft Specialities:
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {(tailor.specialities || []).map((spec, i) => (
                            <span
                              key={i}
                              className="text-[10px] font-medium bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md border border-slate-200/80"
                            >
                              {spec}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Bottom Action: Assign Work to Tailor */}
                    <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[10px] text-slate-400 font-medium">
                        Completed: <strong>{tailor.completedOrdersCount || 0}</strong> dresses
                      </span>

                      <button
                        onClick={() => {
                          onAssignWorkToTailor(tailor.name);
                          onClose();
                        }}
                        className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-2xs flex items-center space-x-1 transition-all"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Assign Work</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
