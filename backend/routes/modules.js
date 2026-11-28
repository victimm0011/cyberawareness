import { Router } from 'express';
import { query } from '../db/pool.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

// Public — iştirakçı üçün
router.get('/', async (req, res) => {
  try {
    const { rows } = await query(
      `SELECT id,title,description,type,order_index,video_url,
       video_min_watch,slide_content,pass_score,xp_reward,game_html
FROM modules WHERE is_active=true ORDER BY order_index`
    );
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Admin — bütün modullar
router.get('/admin/all', requireAdmin, async (req, res) => {
  try {
    const { rows } = await query(
      `SELECT m.*,COUNT(q.id) as question_count
       FROM modules m LEFT JOIN questions q ON q.module_id=m.id
       GROUP BY m.id ORDER BY m.order_index`
    );
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Admin — tək modul tam (game_html daxil)
router.get('/admin/:id', requireAdmin, async (req, res) => {
  try {
    const { rows: [mod] } = await query('SELECT * FROM modules WHERE id=$1', [req.params.id]);
    if (!mod) return res.status(404).json({ error: 'Tapılmadı' });
    const { rows: questions } = await query(
      'SELECT * FROM questions WHERE module_id=$1 ORDER BY order_index', [mod.id]
    );
    res.json({ ...mod, questions });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Public — tək modul (quiz sualları daxil, game_html daxil)
router.get('/:id', async (req, res) => {
  try {
    const { rows: [mod] } = await query(
      'SELECT * FROM modules WHERE id=$1 AND is_active=true', [req.params.id]
    );
    if (!mod) return res.status(404).json({ error: 'Tapılmadı' });
    let questions = [];
    if (mod.type === 'quiz') {
      const { rows } = await query(
        'SELECT id,text,options,order_index,explanation FROM questions WHERE module_id=$1 ORDER BY order_index',
        [mod.id]
      );
      questions = rows;
    }
    res.json({ ...mod, questions });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Quiz cavablarını yoxla
router.post('/:id/check-quiz', async (req, res) => {
  try {
    const { answers } = req.body;
    const { rows: questions } = await query(
      'SELECT id,correct_index,explanation FROM questions WHERE module_id=$1', [req.params.id]
    );
    const results = questions.map(q => ({
      questionId: q.id,
      correct: answers[q.id] === q.correct_index,
      correct_index: q.correct_index,
      explanation: q.explanation
    }));
    const score = Math.round(results.filter(r => r.correct).length / results.length * 100);
    res.json({ score, results });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Admin — yeni modul yarat
router.post('/', requireAdmin, async (req, res) => {
  try {
    const {
      title, description, type,
      video_url, video_min_watch,
      game_html, slide_content,
      pass_score, xp_reward, questions = []
    } = req.body;
    const { rows: [{ max }] } = await query('SELECT MAX(order_index) as max FROM modules');
    const order_index = (max ?? -1) + 1;
    const { rows: [mod] } = await query(
      `INSERT INTO modules
         (title,description,type,order_index,video_url,video_min_watch,
          game_html,slide_content,pass_score,xp_reward,created_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
      [title, description, type, order_index,
       video_url || null, video_min_watch || 80,
       game_html || null, slide_content || null,
       pass_score || 70, xp_reward || 100, req.admin.id]
    );
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      await query(
        `INSERT INTO questions (module_id,text,options,correct_index,explanation,order_index)
         VALUES ($1,$2,$3,$4,$5,$6)`,
        [mod.id, q.text, JSON.stringify(q.options), q.correct_index, q.explanation || null, i]
      );
    }
    res.json(mod);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Admin — modulu yenilə
router.patch('/:id', requireAdmin, async (req, res) => {
  try {
    const {
      title, description, type,
      video_url, video_min_watch,
      game_html, slide_content,
      pass_score, xp_reward, is_active, questions
    } = req.body;
    const { rows: [mod] } = await query(
      `UPDATE modules SET
         title=$1,description=$2,type=$3,
         video_url=$4,video_min_watch=$5,
         game_html=$6,slide_content=$7,
         pass_score=$8,xp_reward=$9,is_active=$10,
         updated_at=now()
       WHERE id=$11 RETURNING *`,
      [title, description, type,
       video_url || null, video_min_watch || 80,
       game_html || null, slide_content || null,
       pass_score || 70, xp_reward || 100,
       is_active !== undefined ? is_active : true,
       req.params.id]
    );
    if (questions !== undefined) {
      await query('DELETE FROM questions WHERE module_id=$1', [req.params.id]);
      for (let i = 0; i < questions.length; i++) {
        const q = questions[i];
        await query(
          `INSERT INTO questions (module_id,text,options,correct_index,explanation,order_index)
           VALUES ($1,$2,$3,$4,$5,$6)`,
          [req.params.id, q.text, JSON.stringify(q.options), q.correct_index, q.explanation || null, i]
        );
      }
    }
    res.json(mod);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Admin — sıra yenilə
router.post('/admin/reorder', requireAdmin, async (req, res) => {
  try {
    const { order } = req.body;
    for (const item of order)
      await query('UPDATE modules SET order_index=$1 WHERE id=$2', [item.order_index, item.id]);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Admin — sil
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    await query('DELETE FROM modules WHERE id=$1', [req.params.id]);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

export default router;
