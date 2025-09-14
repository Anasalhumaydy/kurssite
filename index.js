
    // إظهار/إخفاء زر العودة للأعلى
    const toTop=document.getElementById('toTop');
    window.addEventListener('scroll',()=>{ toTop.style.display = window.scrollY>400? 'block':'none'; });
    toTop.addEventListener('click',()=> window.scrollTo({top:0,behavior:'smooth'}));

    // تفعيل رابط نشط في النافبار عند التمرير
    const sections=[...document.querySelectorAll('section, header')];
    const navLinks=[...document.querySelectorAll('.nav-link')];
    const obs=new IntersectionObserver((entries)=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){
          const id=entry.target.getAttribute('id');
          navLinks.forEach(l=>l.classList.toggle('active', l.getAttribute('href')==='#'+id));
        }
      });
    },{threshold:0.5});
    sections.forEach(s=>s.id && obs.observe(s));

    // Bootstrap native Validation
(()=>{
'use strict';
const form=document.getElementById('loginForm');
form.addEventListener('submit', (e)=>{
if(!form.checkValidity()){
e.preventDefault();
e.stopPropagation();
} else {
e.preventDefault();
// TODO: Ersetze dies mit deinem echten Login-Request (fetch/axios)
document.getElementById('loginAlert').classList.remove('d-none');
}
form.classList.add('was-validated');
});
})();


// Password visibility toggle
document.querySelectorAll('.password-toggle').forEach((btn)=>{
btn.addEventListener('click',()=>{
const input=document.querySelector(btn.dataset.target);
const icon=btn.querySelector('i');
if(!input) return;
input.type = input.type==='password' ? 'text' : 'password';
icon.classList.toggle('fa-eye');
icon.classList.toggle('fa-eye-slash');
});
});



// إعدادات
const API_URL = '/api/teachers'; // عدّلها لو API بمسار آخر
const PAGE_SIZE = 9;

// عناصر DOM
const grid = document.getElementById('teachersGrid');
const pager = document.getElementById('pager');
const qInput = document.getElementById('q');
const specialtySelect = document.getElementById('specialty');
const sortSelect = document.getElementById('sort');
const resetBtn = document.getElementById('resetFilters');

// حالة
let allTeachers = [];
let filtered = [];
let page = 1;

// Helpers
const fallbackPhoto = 'image/OIP (1).webp';
const star = (n)=> '★'.repeat(Math.round(n)) + '☆'.repeat(5 - Math.round(n));

function renderSkeleton(count=9){
  grid.innerHTML = Array.from({length:count}).map(() => `
    <div class="col-sm-6 col-lg-4">
      <div class="skel">
        <div class="ph img"></div>
        <div class="ph lg"></div>
        <div class="ph md"></div>
      </div>
    </div>
  `).join('');
}

function renderPager(total){
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  let html = '';
  for(let i=1;i<=pages;i++){
    html += `<li class="page-item ${i===page?'active':''}">
      <button class="page-link" data-page="${i}">${i}</button>
    </li>`;
  }
  pager.innerHTML = html;
  pager.querySelectorAll('.page-link').forEach(btn=>{
    btn.addEventListener('click', () => {
      page = Number(btn.dataset.page);
      renderGrid();
      window.scrollTo({top:0,behavior:'smooth'});
    });
  });
}

function filterData(){
  const q = (qInput.value || '').toLowerCase().trim();
  const spec = specialtySelect.value;

  filtered = allTeachers.filter(t=>{
    const hay = [
      t.name, t.title, t.bio, ...(t.skills||[]), t.specialty
    ].filter(Boolean).join(' ').toLowerCase();

    const passText = q ? hay.includes(q) : true;
    const passSpec = spec ? (t.specialty === spec || (t.skills||[]).includes(spec)) : true;
    return passText && passSpec;
  });

  // sort
  const s = sortSelect.value;
  filtered.sort((a,b)=>{
    if(s==='experience') return (b.experience||0) - (a.experience||0);
    if(s==='rating') return (b.rating||0) - (a.rating||0);
    // name
    return (a.name||'').localeCompare(b.name||'', 'ar');
  });

  page = 1;
}

function renderGrid(){
  const start = (page-1) * PAGE_SIZE;
  const data = filtered.slice(start, start + PAGE_SIZE);

  if(!data.length){
    grid.innerHTML = `<div class="col-12 text-center text-muted">لا توجد نتائج مطابقة.</div>`;
    renderPager(0);
    return;
  }

  grid.innerHTML = data.map(t => {
    const photo = t.photo || fallbackPhoto;
    const rating = t.rating ?? 4.5;
    const exp = t.experience ? `${t.experience} سنة خبرة` : 'خبرة متميزة';
    const skills = (t.skills||[]).slice(0,5).map(s=>`<span class="badge badge-skill">${s}</span>`).join(' ');
    return `
      <div class="col-sm-6 col-lg-4">
        <article class="teacher-card h-100 d-flex flex-column">
          <img src="${photo}" alt="${t.name||'معلم'}" loading="lazy" onerror="this.src='${fallbackPhoto}'">
          <div class="pt-3">
            <h5 class="fw-bold mb-1">${t.name||'—'}</h5>
            <p class="teacher-meta mb-2">${t.title||''}</p>
            <div class="d-flex justify-content-between align-items-center mb-2">
              <small class="teacher-meta"><i class="fa fa-briefcase ms-1"></i> ${exp}</small>
              <small class="rating" title="التقييم ${rating}">
                <span>${star(rating)}</span> <span class="teacher-meta">(${rating.toFixed(1)})</span>
              </small>
            </div>
            <div class="d-flex flex-wrap gap-2">${skills}</div>
          </div>
          <div class="mt-3 d-flex gap-2">
            <button class="btn btn-outline-primary w-50" data-action="details" data-id="${t.id}"><i class="fa fa-id-card-o ms-1"></i> التفاصيل</button>
            <a class="btn btn-primary w-50" href="auth.html"><i class="fa fa-calendar-check-o ms-1"></i> احجز الآن</a>
          </div>
        </article>
      </div>
    `;
  }).join('');

  // wire details
  grid.querySelectorAll('[data-action="details"]').forEach(btn=>{
    btn.addEventListener('click', () => openDetails(btn.dataset.id));
  });

  renderPager(filtered.length);
}

function openDetails(id){
  const t = allTeachers.find(x => String(x.id) === String(id));
  if(!t) return;

  document.getElementById('tmName').textContent = t.name || '';
  document.getElementById('tmTitle').textContent = t.title || '';
  document.getElementById('tmPhoto').src = t.photo || fallbackPhoto;
  document.getElementById('tmPhoto').onerror = (e)=> e.target.src = fallbackPhoto;

  const rating = t.rating ?? 4.5;
  document.getElementById('tmExp').textContent = t.experience ? `${t.experience} سنة خبرة` : 'خبرة متميزة';
  document.getElementById('tmRating').textContent = `التقييم ${rating.toFixed(1)} / 5`;

  document.getElementById('tmBio').textContent = t.bio || '—';
  const skillsWrap = document.getElementById('tmSkills');
  skillsWrap.innerHTML = (t.skills||[]).map(s=>`<span class="badge badge-skill">${s}</span>`).join(' ');

  const modal = new bootstrap.Modal(document.getElementById('teacherModal'));
  modal.show();
}

function wireFilters(){
  [qInput, specialtySelect, sortSelect].forEach(el=>{
    el.addEventListener('input', () => { filterData(); renderGrid(); });
    el.addEventListener('change', () => { filterData(); renderGrid(); });
  });
  resetBtn.addEventListener('click', ()=>{
    qInput.value = '';
    specialtySelect.value = '';
    sortSelect.value = 'name';
    filterData(); renderGrid();
  });
}

async function loadTeachers(){
  renderSkeleton(PAGE_SIZE);

  try{
    const res = await fetch(API_URL, {headers:{'Accept':'application/json'}});
    if(!res.ok) throw new Error('Network');
    let data = await res.json();

    // توقّع شكل البيانات [{id,name,title,photo,bio,experience, rating, specialty, skills:[]}, ...]
    if(!Array.isArray(data)) data = [];

    // قيم افتراضية
    allTeachers = data.map((t,i)=>({
      id: t.id ?? i+1,
      name: t.name ?? '—',
      title: t.title ?? '',
      photo: t.photo ?? '',
      bio: t.bio ?? '',
      experience: Number(t.experience ?? 0),
      rating: Number(t.rating ?? 4.5),
      specialty: t.specialty ?? '',
      skills: Array.isArray(t.skills) ? t.skills : []
    }));

  }catch(e){
    // في حال فشل API، أضف بيانات وهمية مفيدة للتطوير
    allTeachers = [
      {id:1,name:'ليلى الشمري',title:'مدربة محادثة معتمدة',photo:'image/R.jpg',bio:'متخصصة في رفع الطلاقة وتخفيف اللكنات.',experience:6,rating:4.8,specialty:'Conversation',skills:['Conversation','Grammar','IELTS']},
      {id:2,name:'يوسف العتيبي',title:'خبير IELTS',photo:'',bio:'تحضير لاختبار IELTS مع خطط مخصصة.',experience:8,rating:4.7,specialty:'IELTS',skills:['IELTS','Writing','Listening']},
      {id:3,name:'سارة المطيري',title:'إنجليزي للأعمال',photo:'image/OIP.webp',bio:'تقديم عروض، مقابلات، ومهارات اجتماعات.',experience:10,rating:4.9,specialty:'Business',skills:['Business','Presentation','Emailing']},
      {id:4,name:'ندى العمري',title:'تعليم الأطفال',photo:'',bio:'محتوى ممتع وبصري يناسب 6–12 سنة.',experience:5,rating:4.6,specialty:'Kids',skills:['Kids','Phonics','Storytelling']},
      {id:5,name:'محمد الحربي',title:'قواعد وصوتيات',photo:'',bio:'تبسيط القواعد وبناء جُمل سليمة.',experience:7,rating:4.5,specialty:'Grammar',skills:['Grammar','Pronunciation','Speaking']},
      {id:6,name:'جون سميث',title:'Native Speaker',photo:'',bio:'محادثات واقعية وتدريب نطق متقدم.',experience:9,rating:4.7,specialty:'Conversation',skills:['Conversation','Pronunciation']},
    ];
  }

  filterData();
  renderGrid();
}

// init
wireFilters();
loadTeachers();
