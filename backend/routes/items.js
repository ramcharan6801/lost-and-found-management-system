import express from 'express';
import multer from 'multer';
import supabase from '../config/supabase.js';

const router = express.Router();

// Multer setup: store uploaded file in memory temporarily before sending to Supabase
const upload = multer({ storage: multer.memoryStorage() });

// GET /api/items - list items, with optional search/filter via query params
router.get('/', async (req, res) => {
  try {
    const { status, category, search } = req.query;

    let query = supabase.from('items').select('*').order('created_at', { ascending: false });

    if (status) query = query.eq('status', status);
    if (category) query = query.eq('category', category);
    if (search) query = query.ilike('title', `%${search}%`);

    const { data, error } = await query;

    if (error) throw error;
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch items' });
  }
});

// POST /api/items - create a new item, with optional image upload
router.post('/', upload.single('image'), async (req, res) => {
  try {
    const { title, description, category, status, location, contact_name, contact_email, contact_phone } = req.body;

    if (!title || !category || !status) {
      return res.status(400).json({ error: 'title, category, and status are required' });
    }

    let image_url = null;

    // If an image file was sent, upload it to Supabase Storage
    if (req.file) {
      const fileName = `${Date.now()}-${req.file.originalname}`;
      const { error: uploadError } = await supabase.storage
        .from(process.env.SUPABASE_BUCKET)
        .upload(fileName, req.file.buffer, { contentType: req.file.mimetype });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from(process.env.SUPABASE_BUCKET)
        .getPublicUrl(fileName);

      image_url = urlData.publicUrl;
    }

    const { data, error } = await supabase
      .from('items')
      .insert([{ title, description, category, status, location, contact_name, contact_email, contact_phone, image_url }])
      .select();

    if (error) throw error;
    res.status(201).json(data[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create item' });
  }
});

// PATCH /api/items/:id - mark item as resolved
router.patch('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { resolved } = req.body;

    const { data, error } = await supabase
      .from('items')
      .update({ resolved })
      .eq('id', id)
      .select();

    if (error) throw error;
    res.json(data[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update item' });
  }
});

export default router;