const BASE_URL = 'https://dummyjson.com/products';

const categoriesListEl = document.getElementById('categories-list');
const productsGridEl = document.getElementById('products-grid');
const seeAllBtn = document.getElementById('see-all-btn');
const categoryTitleEl = document.getElementById('current-category-title');
const productsCountEl = document.getElementById('products-count');

const modalEl = document.getElementById('product-modal');
const modalBodyEl = document.getElementById('modal-body');
const closeModalBtn = document.getElementById('close-modal');

async function fetchProducts() {
    showLoader();
    try {
        const res = await fetch(`${BASE_URL}?limit=100`);
        if (!res.ok) throw new Error(`Помилка HTTP: ${res.status}`);

        const data = await res.json();
        const sortedProducts = [...data.products].sort((a, b) => {
            const aIsWatch = a.category.includes('watch') ? -1 : 1;
            const bIsWatch = b.category.includes('watch') ? -1 : 1;
            return aIsWatch - bIsWatch;
        });

        categoryTitleEl.textContent = 'Усі товари';
        renderProducts(sortedProducts);
    } catch (error) {
        console.error('Помилка завантаження товарів:', error);
        productsGridEl.innerHTML = `<p class="loader">Не вдалося завантажити товари.</p>`;
    }
}

async function fetchCategories() {
    try {
        const res = await fetch(`${BASE_URL}/categories`);
        if (!res.ok) throw new Error(`Помилка HTTP: ${res.status}`);

        const categories = await res.json();
        renderCategories(categories);
    } catch (error) {
        console.error('Помилка завантаження категорій:', error);
        categoriesListEl.innerHTML = `<li>Помилка завантаження категорій</li>`;
    }
}

async function fetchProductsByCategory(slug, categoryName) {
    showLoader();
    try {
        const res = await fetch(`${BASE_URL}/category/${slug}`);
        if (!res.ok) throw new Error(`Помилка HTTP: ${res.status}`);

        const data = await res.json();
        categoryTitleEl.textContent = categoryName;
        renderProducts(data.products);
    } catch (error) {
        console.error(`Помилка завантаження категорії ${slug}:`, error);
        productsGridEl.innerHTML = `<p class="loader">Не вдалося завантажити товари категорії.</p>`;
    }
}

async function fetchProductById(id) {
    try {
        const res = await fetch(`${BASE_URL}/${id}`);
        if (!res.ok) throw new Error(`Помилка HTTP: ${res.status}`);

        const product = await res.json();
        showProductModal(product);
    } catch (error) {
        console.error(`Помилка завантаження товару #${id}:`, error);
    }
}

function renderCategories(categories) {
    categoriesListEl.innerHTML = '';

    const orderedCategories = [...categories].sort((a, b) => {
        const aWatch = a.slug.includes('watch') ? -1 : 1;
        const bWatch = b.slug.includes('watch') ? -1 : 1;
        return aWatch - bWatch;
    });

    orderedCategories.forEach(category => {
        const li = document.createElement('li');
        const isWatch = category.slug.includes('watch');
        li.textContent = isWatch ? `${category.name}` : category.name;
        li.dataset.slug = category.slug;

        if (isWatch) {
            li.classList.add('watch-category');
        }

        li.addEventListener('click', () => {
            setActiveFilter(li);
            fetchProductsByCategory(category.slug, category.name);
        });

        categoriesListEl.appendChild(li);
    });
}

function renderProducts(products) {
    productsGridEl.innerHTML = '';
    productsCountEl.textContent = products.length;

    if (!products.length) {
        productsGridEl.innerHTML = `<p class="loader">Товарів не знайдено.</p>`;
        return;
    }

    products.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';

        card.innerHTML = `
            <div>
                <img src="${product.thumbnail}" alt="${product.title}" loading="lazy">
                <div class="product-category">${product.category}</div>
                <h3 class="product-title">${product.title}</h3>
            </div>
            <div class="product-footer">
                <span class="product-price">$${product.price}</span>
                <button class="details-btn" data-id="${product.id}">Детальніше</button>
            </div>
        `;

        card.querySelector('.details-btn').addEventListener('click', () => {
            fetchProductById(product.id);
        });

        productsGridEl.appendChild(card);
    });
}

function setActiveFilter(activeElement) {
    document.querySelectorAll('.categories-list li').forEach(el => el.classList.remove('active'));
    seeAllBtn.classList.remove('active');
    activeElement.classList.add('active');
}

function showLoader() {
    productsGridEl.innerHTML = `<p class="loader">Завантаження каталогу...</p>`;
}

function showProductModal(product) {
    modalBodyEl.innerHTML = `
        <img src="${product.thumbnail}" alt="${product.title}" style="width:100%; max-height:220px; object-fit:contain; margin-bottom:14px;">
        <h2>${product.title}</h2>
        <p style="color:#78716c; margin:6px 0;">Бренд: <strong>${product.brand || 'Не вказано'}</strong> | Рейтинг: ⭐ ${product.rating}</p>
        <p style="margin:12px 0; line-height:1.5;">${product.description}</p>
        <p style="font-size:1.3rem; font-weight:bold; color:#b45309;">Ціна: $${product.price}</p>
    `;
    modalEl.classList.remove('hidden');
}

seeAllBtn.addEventListener('click', () => {
    setActiveFilter(seeAllBtn);
    fetchProducts();
});

closeModalBtn.addEventListener('click', () => modalEl.classList.add('hidden'));
modalEl.addEventListener('click', (e) => {
    if (e.target === modalEl) modalEl.classList.add('hidden');
});

document.addEventListener('DOMContentLoaded', () => {
    fetchCategories();
    fetchProducts();
});