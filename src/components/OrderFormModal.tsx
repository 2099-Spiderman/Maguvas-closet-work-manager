import React, { useState, useEffect } from 'react';
import { WorkOrder, Priority, OrderStatus } from '../types';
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
} from 'lucide-react';

interface OrderFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (orderData: Partial<WorkOrder>) => Promise<void>;
  initialData?: WorkOrder | null;
}

export const OrderFormModal: React.FC<OrderFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialData,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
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
  }, [initialData, isOpen]);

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
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (event) => {
          if (event.target?.result) {
            setImages((prev) => [...prev, event.target!.result as string]);
          }
        };
        reader.readAsDataURL(file);
      }
    });
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  // Quick customization tag inserter
  const addCustomizationTag = (tag: string) => {
    setCustomizations((prev) => (prev ? `${prev}, ${tag}` : tag));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setError('Please specify who the dress is for (Customer Name).');
      return;
    }
    if (!title.trim()) {
      setError('Please provide a dress title/item name.');
      return;
    }
    if (!readyByDate) {
      setError('Please choose a ready-by target date.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const measurementsData = showMeasurements
      ? {
          chest,
          waist,
          hip,
          shoulder,
          length,
          sleeves,
          armhole,
          frontNeck,
          backNeck,
          customNotes,
        }
      : undefined;

    try {
      await onSubmit({
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        title: title.trim(),
        category,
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
              {initialData ? 'Edit Work Order' : 'Assign New Work to Swetha'}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Specify client specs, deadline, customizations & attach reference photos.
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
                        className={`px-2 py-1 rounded text-xs font-semibold flex items-center justify-center border transition-all ${
                          isSelected
                            ? `${cfg.badge} ring-1 ring-blue-600 font-bold shadow-2xs`
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full mr-1 ${cfg.dot}`} />
                        {cfg.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Ready By Target Date */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  When to be ready by? <span className="text-rose-600">*</span>
                </label>
                <input
                  id="input-ready-by-date"
                  type="date"
                  required
                  value={readyByDate}
                  onChange={(e) => setReadyByDate(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg focus:ring-1 focus:ring-blue-500 bg-white text-slate-800 outline-none"
                />
                {/* Quick date presets */}
                <div className="flex items-center space-x-1 mt-1">
                  <button
                    type="button"
                    onClick={() => setQuickDate(0)}
                    className="text-[10px] px-1.5 py-0.5 rounded bg-slate-200 hover:bg-slate-300 text-slate-700"
                  >
                    Today
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuickDate(1)}
                    className="text-[10px] px-1.5 py-0.5 rounded bg-slate-200 hover:bg-slate-300 text-slate-700"
                  >
                    Tomorrow
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuickDate(3)}
                    className="text-[10px] px-1.5 py-0.5 rounded bg-slate-200 hover:bg-slate-300 text-slate-700"
                  >
                    3 Days
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuickDate(7)}
                    className="text-[10px] px-1.5 py-0.5 rounded bg-slate-200 hover:bg-slate-300 text-slate-700"
                  >
                    1 Week
                  </button>
                </div>
              </div>

              {/* Stitching Price & Advance */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Stitching Price (₹)
                </label>
                <div className="relative">
                  <IndianRupee className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
                  <input
                    id="input-price"
                    type="number"
                    min="0"
                    placeholder="e.g. 1500"
                    value={price}
                    onChange={(e) => setPrice(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full pl-7 pr-2 py-1.5 text-xs border border-slate-200 rounded-lg focus:ring-1 focus:ring-blue-500 bg-white font-medium text-slate-800 outline-none"
                  />
                </div>
                <div className="mt-1 flex items-center justify-between">
                  <span className="text-[10px] text-slate-500">Advance Paid:</span>
                  <input
                    type="number"
                    min="0"
                    placeholder="Advance"
                    value={advancePaid}
                    onChange={(e) => setAdvancePaid(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-20 px-2 py-0.5 text-xs border border-slate-200 rounded bg-white text-slate-800 outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Work Description & Customizations */}
          <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 space-y-3">
            <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center">
              <FileText className="w-3.5 h-3.5 mr-1 text-blue-600" />
              3. Description & Customization Instructions
            </h3>

            {/* Description */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Work Description & Notes for Swetha
              </label>
              <textarea
                id="input-description"
                rows={2}
                placeholder="Explain the pattern, fabric type, special stitching instructions, zips, or care details..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:ring-1 focus:ring-blue-500 bg-white text-slate-800 outline-none"
              />
            </div>

            {/* Customizations */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Customizations & Styling Requirements
                </label>
                <span className="text-[10px] text-slate-400">Click quick tags below to add</span>
              </div>
              <textarea
                id="input-customizations"
                rows={2}
                placeholder="e.g. Boat neck front, Deep pot neck back with Dori & Heavy Latkans, Princess cut, Cotton lining..."
                value={customizations}
                onChange={(e) => setCustomizations(e.target.value)}
                className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:ring-1 focus:ring-blue-500 bg-white text-slate-800 outline-none"
              />

              {/* Quick tags */}
              <div className="flex flex-wrap gap-1 mt-1.5">
                {[
                  'Princess Cut',
                  'Boat Neck',
                  'Deep Pot Neck Back',
                  'Elbow Sleeves',
                  'Puff Sleeves',
                  'Heavy Latkans & Dori',
                  'Cotton Lining Included',
                  'Padded Cups',
                  'Gold Piping',
                  'Back Open Hook',
                  'Side Concealed Zip',
                  '2-inch Extra Margin',
                ].map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => addCustomizationTag(tag)}
                    className="text-[10px] px-2 py-0.5 rounded-full bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 transition-colors"
                  >
                    + {tag}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Section 4: Photo Attachments */}
          <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center">
                <ImageIcon className="w-3.5 h-3.5 mr-1 text-blue-600" />
                4. Dress Photos & Reference Pictures
              </h3>
              <span className="text-[10px] text-slate-500">
                {images.length} photo{images.length === 1 ? '' : 's'} added
              </span>
            </div>

            {/* Upload Box */}
            <div className="border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-lg p-3 text-center bg-white transition-colors cursor-pointer relative">
              <input
                id="file-upload-dress-photo"
                type="file"
                multiple
                accept="image/*"
                onChange={handleImageUpload}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              />
              <div className="flex flex-col items-center justify-center space-y-1">
                <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Upload className="w-4 h-4" />
                </div>
                <p className="text-xs font-semibold text-slate-800">
                  Click or Drag & Drop dress reference pictures
                </p>
                <p className="text-[10px] text-slate-400">
                  Upload blouse design, neck pattern, embroidery reference, or fabric photos
                </p>
              </div>
            </div>

            {/* Previews */}
            {images.length > 0 && (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 pt-1">
                {images.map((img, idx) => (
                  <div key={idx} className="relative group rounded-md overflow-hidden border border-slate-200 aspect-square bg-slate-100">
                    <img
                      src={img}
                      alt={`Reference ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      className="absolute top-1 right-1 bg-rose-600 text-white p-1 rounded opacity-80 group-hover:opacity-100 shadow-xs transition-opacity"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section 5: Optional Measurements Collapse */}
          <div className="border border-slate-200 rounded-lg overflow-hidden bg-white">
            <button
              type="button"
              onClick={() => setShowMeasurements(!showMeasurements)}
              className="w-full px-3.5 py-2.5 bg-slate-50 hover:bg-slate-100 flex items-center justify-between text-left transition-colors"
            >
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-700 flex items-center">
                <Ruler className="w-3.5 h-3.5 mr-1 text-blue-600" />
                5. Measurements Slip (Optional / Expandable)
              </span>
              <span className="text-xs font-semibold text-blue-600">
                {showMeasurements ? 'Hide Measurements' : '+ Add / View Measurements'}
              </span>
            </button>

            {showMeasurements && (
              <div className="p-3.5 grid grid-cols-2 sm:grid-cols-3 gap-2.5 bg-slate-50/50 border-t border-slate-200">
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
                : 'Post Work to Swetha'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
