import express from 'express';
import supabase from '../config/supabase.js';

const router = express.Router();

// GET /api/messages/:itemId - get all messages for an item
router.get('/:itemId', async (req, res) => {
  try {
    const { itemId } = req.params;

    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('item_id', itemId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

// POST /api/messages - leave a message on an item
router.post('/', async (req, res) => {
  try {
    const { item_id, sender_name, sender_contact, message } = req.body;

    if (!item_id || !sender_name || !message) {
      return res.status(400).json({ error: 'item_id, sender_name, and message are required' });
    }

    const { data, error } = await supabase
      .from('messages')
      .insert([{ item_id, sender_name, sender_contact, message }])
      .select();

    if (error) throw error;
    res.status(201).json(data[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to post message' });
  }
});

export default router;