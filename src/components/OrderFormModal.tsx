import React, { useState, useEffect } from 'react';
import { WorkOrder, Priority, OrderStatus, UserProfile } from '../types';
import { CATEGORIES, PRIORITY_CONFIG } from '../utils/formatters';
import {
  X,
  Upload,
  Image as ImageIcon,
  Calendar,
  IndianRupee,
  User,
  Phone,
  Tag,
  FileText,
  Sliders,
  Ruler,
  AlertCircle,
  Plus,
  Trash2,
  Sparkles,
  Camera,
  Scissors,
  CheckCircle2,
  Briefcase,
  Star,
} from 'lucide-react';

interface OrderFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (orderData: Partial<WorkOrder>) => Promise<void>;
  initialData?: WorkOrder | null;
  tailors: UserProfile[];
  defaultAssignedTo?: string;
}

export const OrderFormModal: React.FC<OrderFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  tailors,
  defaultAssignedTo,
}) => {
  const onlyTailors = tailors.filter((t) => t.role === 'tailor');

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [assignedTo, setAssignedTo] = useState('');
  const [description, setDescription] = useState('');
  const [customizations, setCustomizations] = useState('');
  const [price, setPrice] = useState<number | ''>('');
  const [advancePaid, setAdvancePaid] = useState<number | ''>('');
  const [readyByDate, setReadyByDate] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [images, setImages] = useState<string[]>([]);
  const [status, setStatus] = useState<OrderStatus>('assigned');

  // Measurements
  const [showMeasurements, setShowMeasurements] = useState(false);
  const [chest, setChest] = useState('');
  const [waist, setWaist] = useState('');
  const [hip, setHip] = useState('');
  const [shoulder, setShoulder] = useState('');
  const [length, setLength] = useState('');
  const [sleeves, setSleeves] = useState('');
  const [armhole, setArmhole] = useState('');
  const [frontNeck, setFrontNeck] = useState('');
  const [backNeck, setBackNeck] = useState('');
  const [customNotes, setCustomNotes] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialData) {
      setCustomerName(initialData.customerName || '');
      setCustomerPhone(initialData.customerPhone || '');
      setTitle(initialData.title || '');
      setCategory(initialData.category || CATEGORIES[0]);
      setAssignedTo(initialData.assignedTo || onlyTailors[0]?.name || 'Swetha');
      setDescription(initialData.description || '');
      setCustomizations(initialData.customizations || '');
      setPrice(initialData.price ?? '');
      setAdvancePaid(initialData.advancePaid ?? '');
      setReadyByDate(initialData.readyByDate || '');
      setPriority(initialData.priority || 'medium');
      setImages(initialData.images || []);
      setStatus(initialData.status || 'assigned');

      if (initialData.measurements && typeof initialData.measurements === 'object') {
        setShowMeasurements(true);
        setChest(initialData.measurements.chest || '');
        setWaist(initialData.measurements.waist || '');
        setHip(initialData.measurements.hip || '');
        setShoulder(initialData.measurements.shoulder || '');
        setLength(initialData.measurements.length || '');
        setSleeves(initialData.measurements.sleeves || '');
        setArmhole(initialData.measurements.armhole || '');
        setFrontNeck(initialData.measurements.frontNeck || '');
        setBackNeck(initialData.measurements.backNeck || '');
        setCustomNotes(initialData.measurements.customNotes || '');
      }
    } else {
      // Defaults for brand new order
      setCustomerName('');
      setCustomerPhone('');
      setTitle('');
      setCategory(CATEGORIES[0]);
      setAssignedTo(defaultAssignedTo || onlyTailors[0]?.name || 'Swetha');
      setDescription('');
      setCustomizations('');
      setPrice('');
      setAdvancePaid('');

      // Default ready-by date to 4 days from now
      const defaultDate = new Date();
      defaultDate.setDate(defaultDate.getDate() + 4);
      setReadyByDate(defaultDate.toISOString().split('T')[0]);

      setPriority('medium');
      setImages([]);
      setStatus('assigned');
      setShowMeasurements(false);
      setChest('');
      setWaist('');
      setHip('');
      setShoulder('');
      setLength('');
      setSleeves('');
      setArmhole('');
      setFrontNeck('');
      setBackNeck('');
      setCustomNotes('');
    }
    setError(null);
  }, [initialData, isOpen, defaultAssignedTo]);

  if (!isOpen) return null;

  // Quick Date Helpers
  const setQuickDate = (days: number) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    setReadyByDate(d.toISOString().split('T')[0]);
  };

  // Image Upload Handler
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file: File) => {
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setImages((prev) => [...prev, event.target!.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleRemoveImage = (index: number) => {
    setImages((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setError('Please specify who this dress is for (Customer Name).');
      return;
    }
    if (!title.trim()) {
      setError('Please provide a dress title/description.');
      return;
    }
    if (!readyByDate) {
      setError('Please specify a ready-by delivery date.');
      return;
    }
    if (!assignedTo) {
      setError('Please choose a tailor specialist to give this work to.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const measurementsData = showMeasurements
        ? {
            chest: chest.trim(),
            waist: waist.trim(),
            hip: hip.trim(),
            shoulder: shoulder.trim(),
            length: length.trim(),
            sleeves: sleeves.trim(),
            armhole: armhole.trim(),
            frontNeck: frontNeck.trim(),
            backNeck: backNeck.trim(),
            customNotes: customNotes.trim(),
          }
        : undefined;

      await onSubmit({
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        title: title.trim(),
        category,
        assignedTo,
        description: description.trim(),
        customizations: customizations.trim(),
        measurements: measurementsData,
        price: Number(price) || 0,
        advancePaid: Number(advancePaid) || 0,
        readyByDate,
        priority,
        images,
        status,
      });
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to save order');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white rounded-xl max-w-3xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden my-auto">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-slate-900 text-white shrink-0 border-b border-slate-800">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white flex items-center">
              {initialData ? 'Edit Work Order' : `Assign Work Order to Specialist`}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Specify client specs, select assigned tailor, deadline, & attach photos.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-800 text-xs flex items-center">
              <AlertCircle className="w-4 h-4 mr-2 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {/* Section 0: TAILOR SPECIALIST SELECTOR (Mother decides who to give work to) */}
          <div className="bg-blue-50/70 p-3.5 rounded-lg border border-blue-200 space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-800 flex items-center">
                <Scissors className="w-3.5 h-3.5 mr-1 text-blue-600" />
                Select Specialist to Assign Work To <span className="text-rose-600 ml-1">*</span>
              </h3>
              <span className="text-[10px] text-blue-700 font-medium">
                Mother's Work Assigner
              </span>
            </div>

            {onlyTailors.length === 0 ? (
              <p className="text-xs text-slate-500">No tailors registered yet. Work will default to Swetha.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                {onlyTailors.map((tailor) => {
                  const isSelected = assignedTo === tailor.name || assignedTo === tailor.id;
                  return (
                    <div
                      key={tailor.id}
                      onClick={() => setAssignedTo(tailor.name)}
                      className={`p-2.5 rounded-lg border cursor-pointer transition-all flex flex-col justify-between ${
                        isSelected
                          ? 'border-blue-600 bg-white ring-2 ring-blue-600/30 shadow-xs'
                          : 'border-blue-100 bg-white/80 hover:bg-white hover:border-blue-300'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-2">
                          <div className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs text-white ${tailor.avatarBg || 'bg-indigo-600'}`}>
                            {tailor.name[0]}
                          </div>
                          <div>
                            <span className="font-bold text-xs text-slate-900 block leading-tight">{tailor.name}</span>
                            <span className="text-[9px] text-slate-500 font-medium">
                              {tailor.experienceYears || 1} yrs exp
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center space-x-1">
                          <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-slate-100 text-slate-700">
                            {tailor.activeOrdersCount || 0} active
                          </span>
                          {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />}
                        </div>
                      </div>

                      {/* Specialities mini-tags */}
                      <div className="flex flex-wrap gap-1 mt-2">
                        {(tailor.specialities || []).slice(0, 3).map((spec, idx) => (
                          <span
                            key={idx}
                            className="text-[9px] font-medium bg-slate-50 text-slate-600 px-1.5 py-0.2 rounded border border-slate-200"
                          >
                            {spec}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Section 1: Customer & Dress Identification */}
          <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 space-y-3">
            <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center">
              <User className="w-3.5 h-3.5 mr-1 text-blue-600" />
              1. Client & Dress Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Who is this dress for? */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Who is this dress for? (Customer Name) <span className="text-rose-600">*</span>
                </label>
                <div className="relative">
                  <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    id="input-customer-name"
                    type="text"
                    required
                    placeholder="e.g., Ananya Sharma, Priya Rao"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:ring-1 focus:ring-blue-500 bg-white text-slate-800 outline-none"
                  />
                </div>
              </div>

              {/* Customer Phone (Optional) */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Customer Phone / Contact (Optional)
                </label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    id="input-customer-phone"
                    type="text"
                    placeholder="e.g., 9876543210"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:ring-1 focus:ring-blue-500 bg-white text-slate-800 outline-none"
                  />
                </div>
              </div>

              {/* Dress Title */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Dress Item / Title <span className="text-rose-600">*</span>
                </label>
                <input
                  id="input-dress-title"
                  type="text"
                  required
                  placeholder="e.g., Heavy Kanjeevaram Bridal Blouse"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:ring-1 focus:ring-blue-500 bg-white text-slate-800 outline-none"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Category
                </label>
                <select
                  id="select-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:ring-1 focus:ring-blue-500 bg-white text-slate-800 outline-none"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: Priority, Deadline & Pricing */}
          <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 space-y-3">
            <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center">
              <Calendar className="w-3.5 h-3.5 mr-1 text-blue-600" />
              2. Priority, Deadline & Pricing
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Priority Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Priority Level
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['urgent', 'high', 'medium', 'low'] as Priority[]).map((p) => {
                    const cfg = PRIORITY_CONFIG[p];
                    const isSelected = priority === p;
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPriority(p)}
                        className={`text-xs py-1 px-2 rounded-lg font-bold transition-all border ${
                          isSelected
                            ? `${cfg.badge} ring-1 ring-offset-1`
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {cfg.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Ready-By Date */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Ready-By Deadline <span className="text-rose-600">*</span>
                </label>
                <input
                  id="input-ready-by-date"
                  type="date"
                  required
                  value={readyByDate}
                  onChange={(e) => setReadyByDate(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:ring-1 focus:ring-blue-500 bg-white text-slate-800 outline-none"
                />
                {/* Quick Date Presets */}
                <div className="flex items-center space-x-1.5 mt-1">
                  <button
                    type="button"
                    onClick={() => setQuickDate(2)}
                    className="text-[10px] bg-slate-200 hover:bg-slate-300 px-1.5 py-0.5 rounded text-slate-700 font-medium"
                  >
                    2 Days
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuickDate(4)}
                    className="text-[10px] bg-slate-200 hover:bg-slate-300 px-1.5 py-0.5 rounded text-slate-700 font-medium"
                  >
                    4 Days
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuickDate(7)}
                    className="text-[10px] bg-slate-200 hover:bg-slate-300 px-1.5 py-0.5 rounded text-slate-700 font-medium"
                  >
                    1 Week
                  </button>
                </div>
              </div>

              {/* Pricing & Advance */}
              <div className="space-y-1.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-0.5">
                    Total Amount (₹)
                  </label>
                  <div className="relative">
                    <IndianRupee className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
                    <input
                      id="input-price"
                      type="number"
                      placeholder="e.g. 2500"
                      value={price}
                      onChange={(e) => setPrice(e.target.value === '' ? '' : Number(e.target.value))}
                      className="w-full pl-7 pr-2.5 py-1.5 text-xs border border-slate-200 rounded-lg focus:ring-1 focus:ring-blue-500 bg-white text-slate-800 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-0.5">
                    Advance Paid (₹)
                  </label>
                  <div className="relative">
                    <IndianRupee className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
                    <input
                      id="input-advance"
                      type="number"
                      placeholder="e.g. 1000"
                      value={advancePaid}
                      onChange={(e) => setAdvancePaid(e.target.value === '' ? '' : Number(e.target.value))}
                      className="w-full pl-7 pr-2.5 py-1.5 text-xs border border-slate-200 rounded-lg focus:ring-1 focus:ring-blue-500 bg-white text-slate-800 outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Design Specs & Instructions */}
          <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 space-y-3">
            <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center">
              <Sliders className="w-3.5 h-3.5 mr-1 text-blue-600" />
              3. Neck Pattern, Sleeve & Customization Specs
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Key Customizations & Style Details
                </label>
                <textarea
                  id="input-customizations"
                  rows={2}
                  placeholder="e.g., Sweetheart front neck, Deep U-back with potli buttons, Elbow-length sleeves with heavy maggam zari border, side zip opening..."
                  value={customizations}
                  onChange={(e) => setCustomizations(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:ring-1 focus:ring-blue-500 bg-white text-slate-800 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Work Notes & Material Instructions
                </label>
                <textarea
                  id="input-description"
                  rows={2}
                  placeholder="e.g., Fabric provided in green pouch. Extra can-can net required for skirt lining. Margin of 2 inches inside..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:ring-1 focus:ring-blue-500 bg-white text-slate-800 outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Reference Photo Attachments */}
          <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center">
                <Camera className="w-3.5 h-3.5 mr-1 text-blue-600" />
                4. Reference Photos & Neck Sketches ({images.length})
              </h3>
              <label className="cursor-pointer bg-white hover:bg-slate-100 text-blue-600 text-xs font-semibold px-2.5 py-1 rounded-lg border border-slate-200 transition-colors flex items-center space-x-1 shadow-2xs">
                <Upload className="w-3 h-3" />
                <span>+ Upload Photos</span>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            </div>

            {images.length === 0 ? (
              <div className="border border-dashed border-slate-300 rounded-lg p-4 text-center bg-white">
                <ImageIcon className="w-6 h-6 text-slate-400 mx-auto mb-1" />
                <p className="text-xs text-slate-500 font-medium">No design reference images attached yet</p>
                <p className="text-[10px] text-slate-400">Upload neck sketches, embroidery samples, or saree photos for precision stitching.</p>
              </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                {images.map((img, idx) => (
                  <div key={idx} className="relative group rounded-lg overflow-hidden border border-slate-200 bg-white aspect-square shadow-2xs">
                    <img
                      src={img}
                      alt={`Reference ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(idx)}
                      className="absolute top-1 right-1 bg-rose-600/90 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section 5: Body Measurements Slip (Expandable) */}
          <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center">
                <Ruler className="w-3.5 h-3.5 mr-1 text-blue-600" />
                5. Body Measurements Slip
              </h3>
              <button
                type="button"
                onClick={() => setShowMeasurements(!showMeasurements)}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                {showMeasurements ? 'Hide Slip' : '+ Attach Measurements'}
              </button>
            </div>

            {showMeasurements && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2 border-t border-slate-200">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 mb-0.5">Chest / Bust (in)</label>
                  <input
                    type="text"
                    placeholder="e.g. 36"
                    value={chest}
                    onChange={(e) => setChest(e.target.value)}
                    className="w-full px-2.5 py-1 text-xs border border-slate-200 rounded bg-white text-slate-800 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 mb-0.5">Waist (in)</label>
                  <input
                    type="text"
                    placeholder="e.g. 30"
                    value={waist}
                    onChange={(e) => setWaist(e.target.value)}
                    className="w-full px-2.5 py-1 text-xs border border-slate-200 rounded bg-white text-slate-800 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 mb-0.5">Hip (in)</label>
                  <input
                    type="text"
                    placeholder="e.g. 38"
                    value={hip}
                    onChange={(e) => setHip(e.target.value)}
                    className="w-full px-2.5 py-1 text-xs border border-slate-200 rounded bg-white text-slate-800 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 mb-0.5">Shoulder (in)</label>
                  <input
                    type="text"
                    placeholder="e.g. 14.5"
                    value={shoulder}
                    onChange={(e) => setShoulder(e.target.value)}
                    className="w-full px-2.5 py-1 text-xs border border-slate-200 rounded bg-white text-slate-800 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 mb-0.5">Dress / Blouse Length (in)</label>
                  <input
                    type="text"
                    placeholder="e.g. 14"
                    value={length}
                    onChange={(e) => setLength(e.target.value)}
                    className="w-full px-2.5 py-1 text-xs border border-slate-200 rounded bg-white text-slate-800 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 mb-0.5">Sleeve Length (in)</label>
                  <input
                    type="text"
                    placeholder="e.g. 10.5"
                    value={sleeves}
                    onChange={(e) => setSleeves(e.target.value)}
                    className="w-full px-2.5 py-1 text-xs border border-slate-200 rounded bg-white text-slate-800 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 mb-0.5">Armhole (in)</label>
                  <input
                    type="text"
                    placeholder="e.g. 16"
                    value={armhole}
                    onChange={(e) => setArmhole(e.target.value)}
                    className="w-full px-2.5 py-1 text-xs border border-slate-200 rounded bg-white text-slate-800 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 mb-0.5">Front Neck Deep (in)</label>
                  <input
                    type="text"
                    placeholder="e.g. 6.5"
                    value={frontNeck}
                    onChange={(e) => setFrontNeck(e.target.value)}
                    className="w-full px-2.5 py-1 text-xs border border-slate-200 rounded bg-white text-slate-800 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 mb-0.5">Back Neck Deep (in)</label>
                  <input
                    type="text"
                    placeholder="e.g. 10.5"
                    value={backNeck}
                    onChange={(e) => setBackNeck(e.target.value)}
                    className="w-full px-2.5 py-1 text-xs border border-slate-200 rounded bg-white text-slate-800 outline-none"
                  />
                </div>
                <div className="col-span-2 sm:col-span-3">
                  <label className="block text-[10px] font-semibold text-slate-600 mb-0.5">Additional Fitting Notes</label>
                  <input
                    type="text"
                    placeholder="e.g. Loose fitting around arms, tight under bust"
                    value={customNotes}
                    onChange={(e) => setCustomNotes(e.target.value)}
                    className="w-full px-2.5 py-1 text-xs border border-slate-200 rounded bg-white text-slate-800 outline-none"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end space-x-2.5 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              id="submit-work-order"
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition-all disabled:opacity-50"
            >
              {isSubmitting
                ? 'Posting Work...'
                : initialData
                ? 'Save Changes'
                : `Post Work to ${assignedTo || 'Tailor'}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
