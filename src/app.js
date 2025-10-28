const API = 'https://jsonplaceholder.typicode.com';

// DOM-элементы интерфейса
const postsContainer = document.getElementById('posts');
const authorsList = document.getElementById('authorsList');
const searchInput = document.getElementById('search');

const modal = document.getElementById('modal');
const modalTitle = document.getElementById('modalTitle');
const modalBody = document.getElementById('modalBody');
const modalComments = document.getElementById('modalComments');
const closeModalBtn = document.getElementById('closeModal');

// Глобальные данные приложения
let allPosts = [];       // Все посты с сервера
let allUsers = [];       // Все пользователи (авторы)
let currentAuthor = null; // ID выбранного автора (null = показывать всех)

// === ИНИЦИАЛИЗАЦИЯ: ЗАГРУЗКА АВТОРОВ И ПОСТОВ ===

// Загружаем список авторов — нужно для фильтрации постов по автору
fetch(`${API}/users`)
  .then(res => res.json())
  .then(users => {
    allUsers = users;
    showAuthors(); // Отображаем кнопки авторов
  });

// Загружаем все посты один раз при старте
async function loadPosts() {
  const res = await fetch(`${API}/posts`);
  allPosts = await res.json();
  showPosts(allPosts);
}
loadPosts();

// === ОТОБРАЖЕНИЕ СПИСКА АВТОРОВ ===

// Создаёт боковое меню с кнопками: "Все" + имена авторов
function showAuthors() {
  authorsList.innerHTML = '';

  // Кнопка "Все" — сбрасывает фильтр по автору
  const allBtn = document.createElement('button');
  allBtn.textContent = 'Все';
  allBtn.classList.add('active');
  allBtn.onclick = () => {
    currentAuthor = null;
    highlightAuthor(allBtn);
    showPosts(allPosts); // Показываем все посты
  };

  const liAll = document.createElement('li');
  liAll.appendChild(allBtn);
  authorsList.appendChild(liAll);

  // Для каждого автора создаём кнопку
  allUsers.forEach(user => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.textContent = user.name;
    btn.onclick = () => {
      currentAuthor = user.id; // Устанавливаем фильтр по автору
      highlightAuthor(btn);
      const filtered = allPosts.filter(p => p.userId === user.id);
      showPosts(filtered);
    };
    li.appendChild(btn);
    authorsList.appendChild(li);
  });
}

// Подсвечивает активную кнопку автора (или "Все")
function highlightAuthor(activeBtn) {
  document.querySelectorAll('.authors button').forEach(b => b.classList.remove('active'));
  activeBtn.classList.add('active');
}

// === ОТОБРАЖЕНИЕ ПОСТОВ ===

// Рендерит массив постов в основной контейнер
function showPosts(posts) {
  postsContainer.innerHTML = '';

  posts.forEach(post => {
    const div = document.createElement('div');
    div.className = 'post';

    const h3 = document.createElement('h3');
    h3.textContent = post.title;

    const p = document.createElement('p');
    p.textContent = post.body.slice(0, 120) + '...'; // Обрезаем для краткости

    const btn = document.createElement('button');
    btn.textContent = 'Подробнее';
    btn.onclick = () => openModal(post); // Открыть детали поста

    div.append(h3, p, btn);
    postsContainer.appendChild(div);
  });
}

// === МОДАЛЬНОЕ ОКНО ===

// Открывает модальное окно с полным текстом поста и комментариями
async function openModal(post) {
  modalTitle.textContent = post.title;
  modalBody.textContent = post.body;
  modalComments.innerHTML = '<p>Загрузка комментариев...</p>';

  modal.classList.add('active');
  document.body.style.overflow = 'hidden'; // Блокируем прокрутку фона

  // Запрашиваем комментарии, связанные с этим постом
  const res = await fetch(`${API}/posts/${post.id}/comments`);
  const comments = await res.json();

  // Отображаем комментарии в модалке
  modalComments.innerHTML = comments.map(c => `
    <div class="comment">
      <strong>${c.name}</strong> <br>
      <em>${c.email}</em>
      <p>${c.body}</p>
    </div>
  `).join('');
}

// Закрытие модального окна
closeModalBtn.onclick = closeModal;
// Также закрываем при клике вне содержимого модалки
window.onclick = e => {
  if (e.target === modal) closeModal();
};

function closeModal() {
  modal.classList.remove('active');
  document.body.style.overflow = ''; // Возвращаем прокрутку
}

// === ПОИСК ===

// Фильтрует посты по тексту в реальном времени
searchInput.addEventListener('input', e => {
  const text = e.target.value.toLowerCase();
  // Ищем совпадения в заголовке или теле поста
  const filtered = allPosts.filter(p =>
    p.title.toLowerCase().includes(text) || p.body.toLowerCase().includes(text)
  );

  // Если выбран конкретный автор — дополнительно фильтруем по нему
  if (currentAuthor) {
    showPosts(filtered.filter(p => p.userId === currentAuthor));
  } else {
    showPosts(filtered);
  }
});