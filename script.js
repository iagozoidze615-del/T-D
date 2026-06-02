const navToggle = document.querySelector('.nav-toggle');
const mainNav = document.querySelector('.main-nav');
const themeToggle = document.querySelector('.theme-toggle');
const backToTop = document.getElementById('backToTop');
const lightbox = document.getElementById('galleryLightbox');
const lightboxClose = document.querySelector('.lightbox-close');
const lightboxIcon = document.getElementById('lightboxIcon');
const lightboxTitle = document.getElementById('lightboxTitle');
const lightboxDescription = document.getElementById('lightboxDescription');
const wishForm = document.getElementById('wishForm');
const wishName = document.getElementById('wishName');
const wishText = document.getElementById('wishText');
const charCount = document.getElementById('charCount');
const wishStatus = document.getElementById('wishStatus');
const clearWishesBtn = document.getElementById('clearWishesBtn');
const wishesDisplay = document.getElementById('wishesDisplay');
const countdownLabel = document.getElementById('countdownLabel');
const specialEventName = document.getElementById('specialEventName');
const specialEventDate = document.getElementById('specialEventDate');
const specialEventSaveBtn = document.getElementById('specialEventSaveBtn');
const countdownStatus = document.getElementById('countdownStatus');
const countdownDays = document.getElementById('countdownDays');
const countdownHours = document.getElementById('countdownHours');
const countdownMinutes = document.getElementById('countdownMinutes');
const countdownSeconds = document.getElementById('countdownSeconds');
const progressFills = document.querySelectorAll('.progress-fill');

const storedTheme = localStorage.getItem('tatiaDateTheme');
const wishesFromStorage = JSON.parse(localStorage.getItem('tatiaWishes') || '[]');
let wishes = Array.isArray(wishesFromStorage) ? wishesFromStorage : [];

const setTheme = (theme) => {
  document.body.classList.toggle('dark-mode', theme === 'dark');
  themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
  localStorage.setItem('tatiaDateTheme', theme);
};

const toggleTheme = () => {
  const nextTheme = document.body.classList.contains('dark-mode') ? 'light' : 'dark';
  setTheme(nextTheme);
};

const preferredTheme = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
setTheme(storedTheme || preferredTheme);

const defaultSpecialEvent = {
  name: 'მომავალი განსაკუთრებული დღე',
  date: new Date(new Date().getFullYear(), 8, 15).toISOString().slice(0, 10),
};

const getStoredSpecialEvent = () => {
  try {
    const stored = JSON.parse(localStorage.getItem('tatiaSpecialEvent'));
    if (stored?.name && stored?.date) {
      return stored;
    }
  } catch (error) {
    return defaultSpecialEvent;
  }
  return defaultSpecialEvent;
};

let specialEvent = getStoredSpecialEvent();
let countdownTarget = new Date(`${specialEvent.date}T00:00:00`);

const padTime = (value) => String(value).padStart(2, '0');

const renderSpecialEvent = () => {
  if (countdownLabel) {
    countdownLabel.textContent = specialEvent.name || defaultSpecialEvent.name;
  }
  if (specialEventName) {
    specialEventName.value = specialEvent.name === defaultSpecialEvent.name ? '' : specialEvent.name;
  }
  if (specialEventDate) {
    specialEventDate.value = specialEvent.date;
  }
};

const setSpecialEventStatus = (message, type = 'success') => {
  if (!countdownStatus) return;
  countdownStatus.textContent = message;
  countdownStatus.className = `countdown-status countdown-status--${type}`;
  setTimeout(() => {
    if (countdownStatus) countdownStatus.textContent = '';
  }, 3800);
};

const updateCountdown = () => {
  if (!countdownDays || !countdownHours || !countdownMinutes || !countdownSeconds) return;
  const now = Date.now();
  const diff = countdownTarget.getTime() - now;
  if (diff <= 0) {
    countdownDays.textContent = '00';
    countdownHours.textContent = '00';
    countdownMinutes.textContent = '00';
    countdownSeconds.textContent = '00';
    return;
  }
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);
  countdownDays.textContent = padTime(days);
  countdownHours.textContent = padTime(hours);
  countdownMinutes.textContent = padTime(minutes);
  countdownSeconds.textContent = padTime(seconds);
};

const animatePlanProgress = () => {
  progressFills.forEach((bar, index) => {
    const progress = Number(bar.dataset.progress) || 0;
    setTimeout(() => {
      bar.style.width = `${progress}%`;
    }, 150 + index * 70);
  });
};

setInterval(updateCountdown, 1000);
updateCountdown();

navToggle?.addEventListener('click', () => {
  mainNav?.classList.toggle('open');
});

window.addEventListener('click', (event) => {
  if (!mainNav || !navToggle) return;
  if (!mainNav.contains(event.target) && !navToggle.contains(event.target)) {
    mainNav.classList.remove('open');
  }
});

themeToggle?.addEventListener('click', toggleTheme);

const updateCharCount = () => {
  const remaining = 200 - wishText.value.length;
  charCount.textContent = `${wishText.value.length} / 200`;
  charCount.style.color = remaining < 0 ? '#ff375f' : 'var(--muted)';
};

const saveSpecialEvent = () => {
  if (!specialEventDate) return;

  const nameValue = specialEventName?.value.trim() || defaultSpecialEvent.name;
  const dateValue = specialEventDate.value;
  const selectedDate = new Date(`${dateValue}T00:00:00`);

  if (!dateValue || isNaN(selectedDate.getTime())) {
    setSpecialEventStatus('გთხოვთ აირჩიოთ ვალიდური თარიღი.', 'error');
    return;
  }

  if (selectedDate <= new Date()) {
    setSpecialEventStatus('აირჩიეთ მომავალი თარიღი.', 'error');
    return;
  }

  specialEvent = {
    name: nameValue,
    date: dateValue,
  };
  countdownTarget = selectedDate;
  localStorage.setItem('tatiaSpecialEvent', JSON.stringify(specialEvent));
  renderSpecialEvent();
  updateCountdown();
  setSpecialEventStatus('მომავალი განსაკუთრებული დღე წარმატებით განახლდა.', 'success');
};

specialEventSaveBtn?.addEventListener('click', saveSpecialEvent);

const showWishStatus = (message, type = 'success') => {
  if (!wishStatus) return;
  wishStatus.textContent = message;
  wishStatus.className = `wish-status wish-status--${type}`;
  setTimeout(() => {
    if (wishStatus) wishStatus.textContent = '';
  }, 3800);
};

const deleteWish = (wishDate) => {
  wishes = wishes.filter((wish) => wish.date !== wishDate);
  localStorage.setItem('tatiaWishes', JSON.stringify(wishes));
  renderWishes();
};

const renderWishes = () => {
  if (!wishes.length) {
    wishesDisplay.innerHTML = '<p class="no-wishes">ჯერ არ არის სურვილები. გახდი პირველი ადამიანი, რომელმაც სურვილი გაუგზავნა.</p>';
    return;
  }

  wishesDisplay.innerHTML = wishes
    .map(
      (wish) => {
        const dateLabel = new Date(wish.date).toLocaleDateString('ka-GE', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        });
        return `
        <div class="wish-item reveal">
          <div class="wish-name">${wish.name} 💕</div>
          <time class="wish-date" datetime="${wish.date}">${dateLabel}</time>
          <div class="wish-text">${wish.text}</div>
          <button type="button" class="wish-remove-btn" aria-label="წაშლა სურვილი" data-wish-date="${wish.date}">წაშლა</button>
        </div>
      `;
      }
    )
    .join('');
};

wishText?.addEventListener('input', updateCharCount);
wishForm?.setAttribute('novalidate', 'true');

const clearWishes = () => {
  wishes = [];
  localStorage.removeItem('tatiaWishes');
  renderWishes();
  showWishStatus('ყველა სურვილი წავშალეთ.', 'info');
};

clearWishesBtn?.addEventListener('click', clearWishes);

wishesDisplay?.addEventListener('click', (event) => {
  const button = event.target.closest('.wish-remove-btn');
  if (!button) return;

  const wishDate = button.dataset.wishDate;
  if (!wishDate) return;

  deleteWish(wishDate);
});

wishForm?.addEventListener('submit', (event) => {
  event.preventDefault();

  const nameValue = wishName.value.trim();
  const textValue = wishText.value.trim();

  if (!nameValue || !textValue) {
    showWishStatus('გთხოვთ, დაამატეთ თქვენი სახელი და სურვილის ტექსტი.', 'error');
    return;
  }

  if (textValue.length > 200) {
    showWishStatus('გთხოვთ, შეამცირეთ ტექსტი 200 ტკს-ში.', 'error');
    return;
  }

  const newWish = {
    name: nameValue,
    text: textValue,
    date: new Date().toISOString(),
  };

  wishes = [newWish, ...wishes].slice(0, 20);
  localStorage.setItem('tatiaWishes', JSON.stringify(wishes));
  wishForm.reset();
  updateCharCount();
  renderWishes();
  observeReveal();
  showWishStatus('თქვენის სურვილი გაიგზავნა წარმატებით.', 'success');
});

const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

const toggleBackToTop = () => {
  if (window.scrollY > 500) {
    backToTop?.classList.add('show');
  } else {
    backToTop?.classList.remove('show');
  }
};

backToTop?.addEventListener('click', scrollToTop);

const smoothAnchors = () => {
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const targetId = link.getAttribute('href');
      const targetElement = document.querySelector(targetId);

      if (targetElement) {
        event.preventDefault();
        targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
        mainNav?.classList.remove('open');
      }
    });
  });
};

const showLightbox = (emoji, title, description) => {
  lightboxIcon.textContent = emoji;
  lightboxTitle.textContent = title;
  lightboxDescription.textContent = description;
  lightbox.classList.add('visible');
  lightbox.setAttribute('aria-hidden', 'false');
};

const hideLightbox = () => {
  lightbox.classList.remove('visible');
  lightbox.setAttribute('aria-hidden', 'true');
};

lightboxClose?.addEventListener('click', hideLightbox);
lightbox?.addEventListener('click', (event) => {
  if (event.target === lightbox) {
    hideLightbox();
  }
});

document.querySelectorAll('.gallery-item').forEach((item) => {
  const openLightbox = () => {
    const emoji = item.dataset.emoji || '📸';
    const title = item.dataset.title || 'სურათი';
    const description = item.dataset.description || '';
    showLightbox(emoji, title, description);
  };

  item.addEventListener('click', openLightbox);
  item.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openLightbox();
    }
  });
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    hideLightbox();
  }
});

const observeReveal = () => {
  const revealElements = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  revealElements.forEach((element) => observer.observe(element));
};

const init = () => {
  renderSpecialEvent();
  updateCharCount();
  renderWishes();
  smoothAnchors();
  observeReveal();
  toggleBackToTop();
  animatePlanProgress();
};

window.addEventListener('scroll', () => {
  toggleBackToTop();
});

init();
