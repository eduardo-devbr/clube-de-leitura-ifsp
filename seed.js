const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { run, get } = require('./db');
const { DEFAULT_LOCATION, brDate } = require('./config');

const READERS = [
  ['Helena Prado', 'helena@example.com', 'Gosto de romances e costumo ler no caminho para a faculdade.'],
  ['Rafael Moura', 'rafael@example.com', 'Leio mais ficção científica, mas estou tentando variar um pouco.'],
  ['Marina Tavares', 'marina@example.com', 'Gosto de marcar os trechos que chamam minha atenção.'],
  ['Joaquim Lima', 'joaquim@example.com', 'Leio no meu ritmo. Quase sempre escolho livros de mistério.']
];

// cps: [trecho, dias a partir de hoje (null = a definir), horário, resumo do encontro]
// talk: [autor, texto, [[autor, resposta]], [quem curtiu]]
const CLUBS = [
  { name: 'Clube Calhamaços', title: 'O Conde de Monte Cristo', author: 'Alexandre Dumas', genre: 'Clássicos', color: '#7a3e3e',
    desc: 'Clube dedicado a ler clássicos grandes, daqueles livros longos que pedem fôlego e que ficam mais fáceis de encarar em grupo.',
    cps: [['Capítulos 1 a 39', -7, '15:00', 'Nos reunimos na biblioteca e conversamos sobre o início do livro e o tamanho da empreitada. Combinamos um ritmo de leitura por semana para chegar juntos ao final.'],
          ['Capítulos 40 a 78', 7, '15:00'], ['Capítulos 79 a 117', 21, '15:00']],
    talk: [[0, 'O livro é grande, mas os capítulos são curtos e o começo prende bastante. Consegui ler uns dez em um fim de semana.', [[2, 'Também estou lendo assim, de pouco em pouco. Dividir em etapas ajuda muito.']], [1, 2]],
           [1, 'Estou anotando os nomes dos personagens, porque são muitos e alguns aparecem com mais de um nome.', [], [0]]] },
  { name: 'Clube de Literatura Nacional', title: 'O Avesso da Pele', author: 'Jeferson Tenório', genre: 'Literatura brasileira', color: '#3f5e4a',
    desc: 'Clube focado em ler apenas livros brasileiros, de autores e autoras do nosso país, de ontem e de hoje.',
    cps: [['Primeiro terço do livro', 5, '18:30'], ['Segundo terço do livro', 19, '18:30'], ['Terço final e conversa', 33, '18:30']],
    talk: [[2, 'A leitura é rápida, mas alguns trechos me fizeram parar e pensar antes de continuar.', [[3, 'Aconteceu o mesmo comigo. Prefiro ler aos poucos para absorver melhor.']], [0, 1]],
           [0, 'Gostei de a história ser contada em um cenário que dá para reconhecer das nossas cidades.', [], [2]]] },
  { name: 'Clube Política no Dia a Dia', title: 'Como as Democracias Morrem', author: 'Steven Levitsky e Daniel Ziblatt', genre: 'Política', color: '#2f4a5c',
    desc: 'Clube focado em ler livros que abordam temas políticos presentes na nossa vida, para entender melhor o que acontece ao nosso redor.',
    cps: [['Introdução e capítulos 1 a 3', 9, '15:00'], ['Capítulos 4 a 6', 23, '15:00'], ['Capítulos 7 a 9 e conclusão', 37, '15:00']],
    talk: [[1, 'Gostei de o livro explicar os conceitos com exemplos de vários países, e não só de um.', [[0, 'Concordo. Os exemplos ajudam a entender o argumento sem precisar saber tudo de política.']], [2, 3]],
           [3, 'Estou lendo com o celular do lado para pesquisar os acontecimentos citados.', [], [1]]] },
  { name: 'Clube de Contemporâneos', title: 'Pessoas Normais', author: 'Sally Rooney', genre: 'Contemporâneo', color: '#6b4c7a',
    desc: 'Clube focado em ler livros atuais e muito comentados, para conversar sobre o que todo mundo está lendo agora.',
    cps: [['Capítulos 1 a 4', 3, '16:00'], ['Capítulos 5 a 8', 17, '16:00'], ['Capítulos 9 a 12', 31, '16:00']],
    talk: [[0, 'Estranhei a falta de aspas nos diálogos no começo, mas depois a leitura fica natural.', [[2, 'Também estranhei. Depois de algumas páginas nem percebi mais.']], [1, 3]],
           [2, 'Dá para entender por que o livro foi tão comentado. A leitura flui bem.', [], [0]]] }
];

async function seed() {
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@clube.com').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  const admin = await get('SELECT id, password FROM users WHERE email = $1', [adminEmail]);
  if (!admin) {
    await run(`INSERT INTO users (name, email, password, role, bio) VALUES ($1, $2, $3, 'admin', $4)`,
      ['Administração', adminEmail, await bcrypt.hash(adminPassword || 'admin123', 10),
       'Cuido dos clubes e dos encontros na biblioteca do IFSP.']);
  } else {
    // Garante o papel de administrador e, se ADMIN_PASSWORD estiver definida, mantém a senha igual a ela.
    // Assim, para trocar a senha basta alterar a variável e reiniciar o servidor.
    await run(`UPDATE users SET role = 'admin' WHERE id = $1`, [admin.id]);
    if (adminPassword && !(await bcrypt.compare(adminPassword, admin.password))) {
      await run('UPDATE users SET password = $1 WHERE id = $2', [await bcrypt.hash(adminPassword, 10), admin.id]);
    }
  }
  if (await get('SELECT id FROM clubs LIMIT 1')) return;

  // Leitores de exemplo (senha aleatória: não dá para entrar com essas contas)
  const locked = await bcrypt.hash(crypto.randomBytes(16).toString('hex'), 10);
  const ids = [];
  for (const [name, email, bio] of READERS) {
    const u = await get(`INSERT INTO users (name, email, password, bio) VALUES ($1, $2, $3, $4)
      ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name RETURNING id`, [name, email, locked, bio]);
    ids.push(u.id);
  }

  for (const [ci, c] of CLUBS.entries()) {
    const club = await get(`INSERT INTO clubs (name, book_title, book_author, genre, description, cover_color)
      VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`, [c.name, c.title, c.author, c.genre, c.desc, c.color]);
    for (const [ki, [label, days, time, recap]] of c.cps.entries()) {
      const date = days === null ? null : `${brDate(days)}T${time}`;
      const cp = await get(`INSERT INTO checkpoints (club_id, chapter_label, meeting_date, location, recap)
        VALUES ($1, $2, $3, $4, $5) RETURNING id`, [club.id, label, date, DEFAULT_LOCATION, recap || null]);
      if (ki !== 0) continue;

      for (const [ui, uid] of ids.entries()) {
        await run('INSERT INTO rsvps (checkpoint_id, user_id, status) VALUES ($1, $2, $3)',
          [cp.id, uid, (ui + ci) % 4 === 3 ? 'maybe' : 'going']);
      }
      let hours = 30;
      for (const [author, text, replies, likers] of c.talk) {
        const m = await get(`INSERT INTO comments (checkpoint_id, user_id, content, created_at)
          VALUES ($1, $2, $3, strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-' || $4 || ' hours')) RETURNING id`, [cp.id, ids[author], text, hours -= 4]);
        for (const [rAuthor, rText] of replies) {
          await run(`INSERT INTO comments (checkpoint_id, user_id, parent_id, content, created_at)
            VALUES ($1, $2, $3, $4, strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-' || $5 || ' hours'))`, [cp.id, ids[rAuthor], m.id, rText, hours -= 2]);
        }
        for (const l of likers) await run('INSERT INTO likes (comment_id, user_id) VALUES ($1, $2)', [m.id, ids[l]]);
      }
    }
  }
  // Quem comentou ou confirmou presença é membro do clube
  await run(`INSERT OR IGNORE INTO members (club_id, user_id)
    SELECT k.club_id, m.user_id FROM comments m JOIN checkpoints k ON k.id = m.checkpoint_id
    UNION SELECT k.club_id, r.user_id FROM rsvps r JOIN checkpoints k ON k.id = r.checkpoint_id`);
}

module.exports = { seed };
