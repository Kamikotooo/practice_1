// Глобальные переменные
let allPosts = [];
let allUsers = [];
let currentUserId = null; // null = все авторы

// DOM элементы
const authorsListEl = document.getElementById('authors-list');
const postsContainerEl = document.getElementById('posts-container');
const modalEl = document.getElementById('modal');
const closeModalBtn = document.getElementById('close-modal');
const modalTitleEl = document.getElementById('modal-title');
const modalContentEl = document.getElementById('modal-content');
const commentsListEl = document.getElementById('comments-list');

// === 1. Загрузка данных с использованием fetch как промиса ===

function fetchPosts() {
  return fetch('https://jsonplaceholder.typicode.com/posts')
    .then(res => res.json())
    .then(posts => {
      allPosts = posts;
      renderPosts();
    });
}

function fetchUsers() {
  return fetch('https://jsonplaceholder.typicode.com/users')
    .then(res => res.json())
    .then(users => {
      allUsers = users;
      renderAuthors();
    });
}

// === 2. Загрузка комментариев с async/await ===

async function fetchCommentsForPost(postId) {
  try {
    const response = await fetch(`https://jsonplaceholder.typicode.com/posts/${postId}/comments`);
    const comments = await response.json();
    return comments;
  } catch (error) {
    console.error('Ошибка загрузки комментариев:', error);
    return [];
  }
}

// === 3. Рендер списка авторов ===

function renderAuthors() {
  // Кнопка "Все"
  const allBtn = document.createElement('li');
  const allLink = document.createElement('button');
  allLink.textContent = 'Все';
  allLink.classList.toggle('active', currentUserId === null);
  allLink.addEventListener('click', () => {
    currentUserId = null;
    renderAuthors();
    renderPosts();
  });
  allBtn.appendChild(allLink);

  const items = [allBtn];

  allUsers.forEach(user => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.textContent = user.name;
    btn.classList.toggle('active', currentUserId == user.id);
    btn.addEventListener('click', () => {
      currentUserId = user.id;
      renderAuthors();
      renderPosts();
    });
    li.appendChild(btn);
    items.push(li);
  });

  authorsListEl.innerHTML = '';
  authorsListEl.append(...items);
}

// === 4. Рендер постов (с фильтрацией) ===

function renderPosts() {
  let postsToShow = currentUserId
    ? allPosts.filter(post => post.userId == currentUserId)
    : allPosts;

  postsContainerEl.innerHTML = '';

  postsToShow.forEach(post => {
    const postEl = document.createElement('div');
    postEl.className = 'post';

    const titleEl = document.createElement('h3');
    titleEl.textContent = post.title;

    const bodyEl = document.createElement('p');
    bodyEl.textContent = post.body;

    const readMoreBtn = document.createElement('button');
    readMoreBtn.textContent = 'Подробнее';
    readMoreBtn.addEventListener('click', () => openModal(post));

    postEl.append(titleEl, bodyEl, readMoreBtn);
    postsContainerEl.appendChild(postEl);
  });
}

// === 5. Модальное окно ===

async function openModal(post) {
  // Найти автора поста
  const author = allUsers.find(u => u.id == post.userId) || { name: 'Неизвестно' };

  modalTitleEl.textContent = post.title;
  modalContentEl.textContent = post.body;

  // Загрузить комментарии
  const comments = await fetchCommentsForPost(post.id);

  commentsListEl.innerHTML = '';
  comments.forEach(comment => {
    const commentEl = document.createElement('div');
    commentEl.className = 'comment';

    const nameEl = document.createElement('strong');
    nameEl.textContent = comment.name;

    const emailEl = document.createElement('em');
    emailEl.textContent = ` (${comment.email})`;

    const bodyEl = document.createElement('p');
    bodyEl.textContent = comment.body;

    commentEl.append(nameEl, emailEl, bodyEl);
    commentsListEl.appendChild(commentEl);
  });

  modalEl.classList.remove('hidden');
}

function closeModal() {
  modalEl.classList.add('hidden');
}

// === 6. Обработчики событий ===

closeModalBtn.addEventListener('click', closeModal);

// Закрытие по клику вне окна
modalEl.addEventListener('click', (e) => {
  if (e.target === modalEl) closeModal();
});

// === 7. Инициализация приложения ===

Promise.all([fetchPosts(), fetchUsers()]);