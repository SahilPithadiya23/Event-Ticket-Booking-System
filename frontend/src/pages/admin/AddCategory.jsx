
import { useState } from 'react';
import { LoaderCircle, Plus, Tag } from 'lucide-react';

import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import categoryService from '../../services/categoryService';

export default function AddCategory() {
  const [form, setForm] = useState({
    name: '',
    description: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!form.name.trim()) {
      setError('Category name is required.');
      return;
    }

    try {
      setLoading(true);

      await categoryService.createCategory(form);

      setForm({
        name: '',
        description: '',
      });

      setSuccess('Category added successfully.');
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Unable to add category.'
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-yellow-400 focus:ring-2 focus:ring-yellow-100';

  return (
    <div className="flex min-h-screen flex-col bg-[#f8f7f2]">
      <Navbar />

      <main className="flex-1 px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-2xl">

          <div className="mb-8">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-yellow-300">
              <Tag size={24} />
            </div>

            <h1 className="text-3xl font-black text-stone-900">
              Add Category
            </h1>

            <p className="mt-2 text-sm text-stone-500">
              Create a new event category.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-5 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-8"
          >
            <div>
              <label className="mb-2 block text-sm font-semibold text-stone-800">
                Category Name
              </label>

              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Music"
                maxLength={50}
                required
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-stone-800">
                Description
              </label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Enter category description"
                rows={4}
                maxLength={300}
                className={inputClass}
              />
            </div>

            {error && (
              <p role="alert" className="text-sm text-red-600">
                {error}
              </p>
            )}

            {success && (
              <p role="status" className="text-sm text-green-600">
                {success}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-yellow-400 px-5 py-3 font-bold text-stone-900 transition hover:bg-yellow-500 disabled:opacity-50"
            >
              {loading ? (
                <LoaderCircle size={18} className="animate-spin" />
              ) : (
                <Plus size={18} />
              )}

              Add Category
            </button>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
}
