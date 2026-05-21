import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { createIssue } from '../api/issues.js';

const CATEGORIES = [
  'Roads',
  'Lights',
  'Garbage',
  'Water',
  'Drainage',
  'Parks',
  'Noise',
  'Other',
];
const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];

export default function Report() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Roads');
  const [priority, setPriority] = useState('Medium');
  const [address, setAddress] = useState('');
  const [pincode, setPincode] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [drag, setDrag] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const onFiles = (list) => {
    const arr = Array.from(list).slice(0, 2);
    setFiles(arr);
    setPreviews(arr.map((f) => URL.createObjectURL(f)));
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDrag(false);
    if (e.dataTransfer.files?.length) onFiles(e.dataTransfer.files);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (pincode && !/^\d{6}$/.test(pincode)) {
      toast.error('Pincode must be 6 digits');
      return;
    }
    const fd = new FormData();
    fd.append('title', title);
    fd.append('description', description);
    fd.append('category', category);
    fd.append('priority', priority);
    fd.append('address', address);
    fd.append('pincode', pincode);
    fd.append('city', city);
    fd.append('state', state);
    files.forEach((f) => fd.append('images', f));

    setSubmitting(true);
    try {
      const { data } = await createIssue(fd);
      toast.success('Report submitted');
      navigate(`/issues/${data._id}`);
    } catch (err) {
      const msg = err.response?.data?.message || 'Could not submit report';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white min-h-[calc(100vh-4rem)] py-10 px-4">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold text-navy mb-2">Report an issue</h1>
        <p className="text-[#6B7280] mb-8">
          Describe the problem clearly. Add photos (up to 2) to help teams verify faster.
        </p>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div>
            <label className="block text-sm font-medium text-[#111827] mb-2">Title</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/30 outline-none"
              placeholder="Short summary of the issue"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#111827] mb-2">Description</label>
            <textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/30 outline-none resize-y min-h-[120px]"
              placeholder="What happened? Where exactly? Any safety concerns?"
            />
          </div>

          <div>
            <p className="text-sm font-medium text-[#111827] mb-3">Category</p>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
                    category === c
                      ? 'bg-primary text-white border-primary'
                      : 'bg-white text-[#6B7280] border-gray-200 hover:border-primary/40'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-medium text-[#111827] mb-3">Priority</p>
            <div className="flex flex-wrap gap-2">
              {PRIORITIES.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
                    priority === p
                      ? 'bg-primary text-white border-primary'
                      : 'bg-white text-[#6B7280] border-gray-200 hover:border-primary/40'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-medium text-[#111827] mb-3">Location</p>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="text-xs text-[#6B7280]">Address</label>
                <input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="mt-1 w-full border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/30 outline-none"
                  placeholder="Street, landmark"
                />
              </div>
              <div>
                <label className="text-xs text-[#6B7280]">Pincode (6 digits)</label>
                <input
                  inputMode="numeric"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="mt-1 w-full border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/30 outline-none"
                  placeholder="110001"
                />
              </div>
              <div>
                <label className="text-xs text-[#6B7280]">City</label>
                <input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-1 w-full border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/30 outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs text-[#6B7280]">State</label>
                <input
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="mt-1 w-full border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/30 outline-none"
                />
              </div>
            </div>
          </div>

          <div>
            <p className="text-sm font-medium text-[#111827] mb-3">Images (max 2)</p>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDrag(true);
              }}
              onDragLeave={() => setDrag(false)}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-2xl p-8 text-center transition-colors ${
                drag ? 'border-primary bg-primary/5' : 'border-gray-200 bg-surface/50'
              }`}
            >
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                id="file"
                onChange={(e) => e.target.files && onFiles(e.target.files)}
              />
              <label htmlFor="file" className="cursor-pointer text-primary font-medium">
                Click to upload
              </label>
              <span className="text-[#6B7280]"> or drag and drop images here</span>
            </div>
            {previews.length > 0 && (
              <div className="flex gap-3 mt-4">
                {previews.map((src) => (
                  <img key={src} src={src} alt="" className="w-24 h-24 object-cover rounded-xl border" />
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-primary text-white font-semibold py-3 rounded-xl hover:bg-primary/90 disabled:opacity-60"
          >
            Submit Report →
          </button>
        </form>
      </div>
    </div>
  );
}
