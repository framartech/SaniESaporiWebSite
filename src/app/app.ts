import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, OnDestroy, computed, inject, signal } from '@angular/core';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Flip } from 'gsap/Flip';
gsap.registerPlugin(ScrollTrigger, Flip);

type Cat = 'glutine' | 'aproteici' | 'latte' | 'vegano' | 'keto' | 'zuccheri' | 'sport';
interface Prodotto { nome: string; marca: string; foto: string; cat: Cat[]; nota: string; }
interface Foglia { x: number; dur: number; delay: number; size: number; sway: number; tono: number; }
interface Germoglio { id: number; x: number; h: number; flip: boolean; }

const NOMI: Record<Cat, string> = {
  glutine: 'Senza glutine', aproteici: 'Aproteici', latte: 'Senza latte', vegano: 'Vegano',
  keto: 'Keto', zuccheri: 'Senza zuccheri', sport: 'Sport e proteine',
};

@Component({
  selector: 'app-root',
  template: `
<div class="avviso">Anteprima di proposta, non è il sito ufficiale di Sani e Sapori. I dati segnati "da verificare" vanno confermati.</div>

<header class="nav">
  <a class="marchio" href="#top" aria-label="Sani e Sapori, inizio pagina">
    <img src="logo.png" alt="" width="52" height="52">
    <span>Sani <em>e</em> Sapori</span>
  </a>
  <nav>
    <a href="#scaffale">Lo scaffale</a>
    <a href="#asl">Celiachia e ASL</a>
    <a href="#freschi">Freschi</a>
    <a href="#dove">Dove siamo</a>
  </nav>
  <a class="btn piccolo" [href]="wa" target="_blank" rel="noopener">WhatsApp</a>
</header>

<main id="top">
  <section class="hero">
    <div class="foglie" aria-hidden="true">
      @for (f of foglie; track $index) {
        <svg viewBox="0 0 40 40" [style.left.%]="f.x" [style.width.px]="f.size" [style.animation-duration.s]="f.dur"
             [style.animation-delay.s]="f.delay" [style.--sway.px]="f.sway" [class]="'t' + f.tono">
          <path d="M20 2C8 10 4 24 12 36c10-2 22-14 20-30-4-2-8-4-12-4z"/><path class="ven" d="M12 36C16 26 22 14 30 6"/>
        </svg>
      }
    </div>

    <div class="hero-testo">
      <p class="kicker"><span class="pallino"></span>Negozio di alimentari · Sant'Anastasia (NA)</p>
      <h1 class="titolo" aria-label="Non rinunciare mai a quello che ami.">
        <span class="riga" aria-hidden="true">@for (p of parole1; track $index) {<span class="parola">{{ p }}</span> }</span>
        <span class="riga" aria-hidden="true">@for (p of parole2; track $index) {<span class="parola">{{ p }}</span> }<span class="parola ami">ami.</span></span>
      </h1>
      <p class="sotto">Specialità senza glutine, aproteiche, senza lattosio, vegane e bio. Siamo <strong>convenzionati ASL</strong> e specializzati nelle intolleranze alimentari… e non solo.</p>
      <div class="azioni">
        <a class="btn" href="#scaffale">Trova il tuo scaffale</a>
        <a class="btn chiaro" [href]="wa" target="_blank" rel="noopener">Scrivici su WhatsApp</a>
      </div>
    </div>

    <div class="vetrina" aria-hidden="true">
      <div class="polaroid p1"><img src="negozio.jpg" alt="" width="332" height="541"></div>
      <div class="polaroid p2"><img src="ovetto.jpg" alt="" width="406" height="475"></div>
      <div class="polaroid p3"><img src="rosticceria-2.jpg" alt="" width="406" height="457"></div>
      <div class="sigillo">
        <svg class="anello" viewBox="0 0 200 200">
          <defs><path id="giro" d="M100 100m-82 0a82 82 0 1 1 164 0a82 82 0 1 1-164 0"/></defs>
          <text><textPath href="#giro">CONVENZIONATO ASL • SENZA GLUTINE • APROTEICI • BIO •</textPath></text>
        </svg>
        <img src="logo.png" alt="" width="258" height="258">
      </div>
    </div>

    <div class="campo" (click)="semina($event)" (keydown.enter)="seminaCentro()" tabindex="0" role="button"
         aria-label="Il campo dell'insegna: tocca per seminare un germoglio">
      <svg class="solchi" viewBox="0 0 1440 140" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 40C300 0 600 10 760 30s420 30 680 0V140H0z" class="terra"/>
        @for (s of solchi; track $index) {<path [attr.d]="s" class="solco"/>}
      </svg>
      @for (g of germogli(); track g.id) {
        <svg class="germoglio" [class.flip]="g.flip" [style.left.px]="g.x" [style.height.px]="g.h" viewBox="0 0 40 80" aria-hidden="true">
          <path class="stelo" d="M20 80C20 60 21 44 20 26"/>
          <path class="f1" d="M20 34C10 34 4 26 4 16c10 0 16 8 16 18z"/>
          <path class="f2" d="M20 28c0-12 8-20 18-20 0 12-8 20-18 20z"/>
        </svg>
      }
      <span class="suggerimento">{{ germogli().length ? 'Sani e sapori crescono qui.' : 'Tocca il campo: semina come il contadino della nostra insegna.' }}</span>
    </div>
  </section>

  <div class="nastro" aria-hidden="true">
    <div class="scorre">
      @for (r of [0, 1]; track r) {
        @for (p of nastro; track $index) {<span>{{ p }}</span><svg viewBox="0 0 40 40"><path d="M20 2C8 10 4 24 12 36c10-2 22-14 20-30-4-2-8-4-12-4z"/></svg>}
      }
    </div>
  </div>

  <section id="scaffale" class="scaffale">
    <div class="testa rivela">
      <p class="etichetta">Lo scaffale giusto per te</p>
      <h2 class="sezione">Dimmi cosa non puoi mangiare,<br>ti mostro cosa <span class="script">puoi</span>.</h2>
      <p class="intro">Scegli la tua esigenza: lo scaffale si riordina da solo. Sono prodotti visti nei post del negozio; disponibilità e prezzi da verificare.</p>
    </div>
    <div class="filtri" role="group" aria-label="Filtra per esigenza">
      <button type="button" [class.on]="filtro() === null" [attr.aria-pressed]="filtro() === null" (click)="filtra(null)">Tutto</button>
      @for (c of categorie; track c) {
        <button type="button" [class.on]="filtro() === c" [attr.aria-pressed]="filtro() === c" (click)="filtra(c)">{{ nomi[c] }}</button>
      }
    </div>
    <p class="conta" aria-live="polite">{{ conteggio() }}</p>
    <div class="ripiani">
      @for (p of prodotti; track p.nome) {
        <article class="prodotto" [class.nascosto]="!visibile(p)" [attr.aria-hidden]="!visibile(p)" [attr.data-flip]="p.nome"
                 (pointermove)="inclina($event)" (pointerleave)="raddrizza($event)">
          <div class="dentro">
          <div class="foto"><img [src]="p.foto" [alt]="p.nome + ' di ' + p.marca" loading="lazy" width="406" height="475"></div>
          <div class="corpo">
            <p class="marca">{{ p.marca }}</p>
            <h3>{{ p.nome }}</h3>
            <p>{{ p.nota }}</p>
            <ul class="tag">@for (c of p.cat; track c) {<li [class]="c">{{ nomi[c] }}</li>}</ul>
          </div>
          </div>
        </article>
      }
    </div>
  </section>

  <section id="asl" class="asl">
    <svg class="onda su" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60V20C240 60 480 0 720 20s480 40 720 0v40z"/></svg>
    <div class="asl-grid">
      <div class="rivela">
        <p class="etichetta chiara">Negozio convenzionato</p>
        <h2 class="sezione">Fai la spesa per la celiachia <span class="script">vicino casa</span>.</h2>
        <p>Sani e Sapori è un negozio di alimentari <strong>convenzionato con l'ASL</strong>: se hai diritto all'assistenza per la celiachia o per una dieta aproteica, qui trovi uno scaffale pensato per te e una persona che conosce i prodotti uno per uno.</p>
        <p class="nota">Come usare i buoni (tessera, importi mensili, documenti da portare): da verificare con il negozio. Nelle storie Instagram c'è una sezione "Buoni spesa celiachia".</p>
        <a class="btn oro" [href]="wa" target="_blank" rel="noopener">Chiedi come funziona</a>
      </div>
      <div class="nuvola rivela" aria-label="Le esigenze che seguiamo">
        @for (e of esigenze; track e; let i = $index) {<span class="bolla" [style.--i]="i">{{ e }}</span>}
        <p class="fonte">Dalla locandina e dalla bio Instagram del negozio.</p>
      </div>
    </div>
  </section>

  <section id="freschi" class="freschi">
    <div class="freschi-testa rivela">
      <p class="buongiorno" aria-hidden="true">buongiorno</p>
      <h2 class="sezione">Ogni mattina, anche prodotti freschi.</h2>
      <p class="intro">Arancini, crocchè, pizze, rustici e pane: è il "buongiorno" che il negozio pubblica sui social. Quali sono senza glutine e gli orari di uscita dal forno: da verificare.</p>
    </div>
    <div class="striscia" tabindex="0" aria-label="Foto dei prodotti freschi, scorri in orizzontale">
      @for (g of freschi; track g.src; let i = $index) {
        <figure [style.--r.deg]="i % 2 ? 2 : -2"><img [src]="g.src" [alt]="g.alt" loading="lazy" width="406" height="460"><figcaption>{{ g.alt }}</figcaption></figure>
      }
    </div>
  </section>

  <section class="sport">
    <div class="sport-foto rivela">
      <img src="proteine.jpg" alt="Proteine in polvere, aminoacidi e integratori sullo scaffale" width="406" height="482" loading="lazy">
      <span class="sticker">Novità</span>
    </div>
    <div class="rivela">
      <p class="etichetta">Per chi si allena</p>
      <h2 class="sezione">Proteine, integratori e snack per il fitness.</h2>
      <blockquote>"Da oggi abbiamo per te anche integratori proteici e prodotti per il fitness."</blockquote>
      <p>Whey, aminoacidi, barrette e milkshake proteici accanto a pane e snack keto: chi fa sport trova qui quello che di solito si compra online. Marche e prezzi da verificare.</p>
    </div>
  </section>

  <section class="storia">
    <div class="rivela">
      <p class="etichetta">La nostra insegna</p>
      <h2 class="sezione">Un contadino che semina.<br>Perché tutto parte da lì.</h2>
      <p>All'ingresso del negozio c'è lui: il contadino che getta i semi su un campo verde. È il nostro modo di dire che mangiare bene, anche con un'intolleranza, comincia dalla scelta dei prodotti giusti.</p>
      <p>Prima eravamo in Via Emilio Merone, oggi ci trovi in <strong>Viale Aldo Moro 22</strong>.</p>
    </div>
    <div class="coppia rivela">
      <img class="a" src="insegna.jpg" alt="L'insegna del negozio: un contadino che semina su un campo a righe verdi" width="406" height="448" loading="lazy">
      <img class="b" src="negozio.jpg" alt="La vetrina del negozio con la scritta convenzionato ASL" width="332" height="541" loading="lazy">
    </div>
  </section>

  <section id="dove" class="dove">
    <div class="info rivela">
      <h2 class="sezione">Passa a trovarci</h2>
      <dl>
        <div><dt>Indirizzo</dt><dd>Viale Aldo Moro 22, 80048 Sant'Anastasia (NA)</dd></div>
        <div><dt>WhatsApp</dt><dd><a [href]="wa" target="_blank" rel="noopener">351 866 1596</a><br><small>dalle grafiche del negozio</small></dd></div>
        <div><dt>Telefono fisso</dt><dd>Da verificare</dd></div>
        <div><dt>Orari</dt><dd>Da verificare<br><small>Chiusura estiva a metà agosto, come da avvisi sui social</small></dd></div>
        <div><dt>Consegne</dt><dd>Consegne a domicilio<br><small>zone e costi da verificare</small></dd></div>
      </dl>
      <div class="social">
        <a href="https://www.instagram.com/sani_e_sapori/" target="_blank" rel="noopener">Instagram</a>
        <a href="https://www.facebook.com/saniesapori" target="_blank" rel="noopener">Facebook</a>
        <a href="https://www.tiktok.com/@saniesapori" target="_blank" rel="noopener">TikTok</a>
      </div>
      <div class="azioni">
        <a class="btn" [href]="mappa" target="_blank" rel="noopener">Apri in Maps</a>
        <a class="btn chiaro" [href]="wa" target="_blank" rel="noopener">Ordina su WhatsApp</a>
      </div>
    </div>
    <div class="cartello rivela" aria-hidden="true">
      <img src="logo.png" alt="" width="258" height="258">
      <p>Non rinunciare <em>mai</em><br>a quello che ami!</p>
    </div>
  </section>
</main>

<footer class="piede">
  <p class="logo-piede">Sani <em>e</em> Sapori</p>
  <p>Negozio di alimentari · Convenzionato ASL · Sant'Anastasia (NA)</p>
  <p class="credito">Anteprima realizzata da <strong>Framartech Cloud Solutions</strong> (&#64;framartech) come proposta di sito. Foto e logo dal profilo Instagram pubblico del negozio.</p>
</footer>
`,
})
export class App implements AfterViewInit, OnDestroy {
  private el = inject(ElementRef<HTMLElement>);
  private ctx?: gsap.Context;
  private cdr = inject(ChangeDetectorRef);
  private nId = 0;
  private riduci = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  wa = 'https://wa.me/39351866' + '1596';
  mappa = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent("Sani e Sapori Viale Aldo Moro 22 Sant'Anastasia");

  parole1 = ['Non', 'rinunciare', 'mai'];
  parole2 = ['a', 'quello', 'che'];
  nastro = ['Senza glutine', 'Aproteici', 'Senza lattosio', 'Vegani', 'Bio', 'Keto', 'Senza zuccheri', 'Proteici', 'Convenzionato ASL'];
  esigenze = ['Senza glutine', 'Aproteici', 'Senza latte', 'Senza lattosio', 'Vegetariani', 'Vegani', 'Senza zuccheri', 'Diabetici', 'Chetogenici', 'Proteici', 'Integratori vegetali', 'Bio'];
  nomi = NOMI;
  categorie: Cat[] = ['glutine', 'aproteici', 'latte', 'vegano', 'keto', 'zuccheri', 'sport'];

  prodotti: Prodotto[] = [
    { nome: 'KePanino e KeFette', marca: 'yeek!', foto: 'kepanino.jpg', cat: ['glutine', 'keto'], nota: 'Pane per hamburger e pane a fette senza glutine, con 2,1 g di carboidrati.' },
    { nome: 'Le tortine margherita', marca: 'Aminò', foto: 'amino.jpg', cat: ['aproteici'], nota: 'Merendine povere di proteine, per chi segue una dieta aproteica.' },
    { nome: 'Ovetto senza latte', marca: 'Mr. Sciocco', foto: 'ovetto.jpg', cat: ['latte', 'vegano'], nota: 'Alternativa 100% vegetale al cioccolato al latte, con sorpresa.' },
    { nome: 'Uova di Pasqua', marca: 'Mr. Sciocco', foto: 'uova-pasqua.jpg', cat: ['latte', 'glutine', 'vegano'], nota: 'Senza latte, senza glutine, senza soia: la Pasqua per tutti, su prenotazione.' },
    { nome: 'Frollini gluten free', marca: 'Lazzaroni', foto: 'lazzaroni.jpg', cat: ['glutine'], nota: 'Con granella di nocciole o gocce di cioccolato, senza olio di palma.' },
    { nome: 'Pita senza glutine', marca: 'Schär', foto: 'schar-pita.jpg', cat: ['glutine'], nota: 'Da farcire come vuoi, per un pranzo veloce senza pensieri.' },
    { nome: 'Cioccolato Choco Zero', marca: 'Choco Zero', foto: 'choco-zero.jpg', cat: ['zuccheri'], nota: 'Tavolette senza zuccheri aggiunti, in tanti gusti diversi.' },
    { nome: 'Panini e snack keto', marca: 'Nattura e altri', foto: 'novita-keto.jpg', cat: ['keto', 'sport'], nota: 'Le novità per chi riduce i carboidrati o cerca più proteine.' },
    { nome: 'Integratori e proteine', marca: 'Platinum, Named Sport e altri', foto: 'integratori-grafica.jpg', cat: ['sport'], nota: 'Whey, aminoacidi e prodotti per il fitness.' },
  ];

  freschi = [
    { src: 'rosticceria-1.jpg', alt: 'Arancini, crocchè e pizze appena sfornati' },
    { src: 'rosticceria-2.jpg', alt: 'Rosticceria mista e pizzette' },
    { src: 'rustici.jpg', alt: 'Rustici, casatiello e pastiera' },
    { src: 'pane.jpg', alt: 'Pane e panini confezionati' },
  ];

  solchi = Array.from({ length: 13 }, (_, i) => {
    const x = -200 + i * 140;
    return `M${x + 300} 30 L${x + 340} 30 L${x + 120} 140 L${x + 40} 140 Z`;
  });

  foglie: Foglia[] = Array.from({ length: 16 }, (_, i) => ({
    x: (i * 37) % 100, dur: 11 + (i % 6) * 2, delay: -((i * 2.3) % 18), size: 18 + (i % 4) * 7, sway: 30 + (i % 5) * 18, tono: i % 3,
  }));

  germogli = signal<Germoglio[]>([]);
  filtro = signal<Cat | null>(null);
  conteggio = computed(() => {
    const f = this.filtro();
    const n = this.prodotti.filter((p) => !f || p.cat.includes(f)).length;
    return f ? `${n} ${n === 1 ? 'prodotto' : 'prodotti'} ${NOMI[f].toLowerCase()} in vetrina` : `${n} prodotti in vetrina`;
  });

  visibile(p: Prodotto) { const f = this.filtro(); return !f || p.cat.includes(f); }

  filtra(c: Cat | null) {
    if (this.filtro() === c) return;
    const root = this.el.nativeElement as HTMLElement;
    const items = root.querySelectorAll('.prodotto');
    const stato = this.riduci ? null : Flip.getState(items, { props: 'opacity' });
    this.filtro.set(c);
    if (!stato) return;
    this.cdr.detectChanges();
    {
      Flip.from(stato, {
        duration: 0.6, ease: 'power3.inOut', absolute: true, stagger: 0.03,
        onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.85, y: 30 }, { opacity: 1, scale: 1, y: 0, duration: 0.5, delay: 0.15 }),
        onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.85, duration: 0.3 }),
      });
    }
  }

  semina(e: MouseEvent) {
    const box = (e.currentTarget as HTMLElement).getBoundingClientRect();
    this.aggiungiGermoglio(e.clientX - box.left);
  }
  seminaCentro() {
    const campo = (this.el.nativeElement as HTMLElement).querySelector('.campo') as HTMLElement;
    this.aggiungiGermoglio(campo.clientWidth * (0.2 + Math.random() * 0.6));
  }
  private aggiungiGermoglio(x: number) {
    const g = { id: ++this.nId, x: x - 20, h: 66 + Math.random() * 46, flip: Math.random() > 0.5 };
    this.germogli.update((s) => [...s, g].slice(-24));
  }

  inclina(e: PointerEvent) {
    if (this.riduci || e.pointerType !== 'mouse') return;
    const c = (e.currentTarget as HTMLElement).querySelector('.dentro') as HTMLElement, b = c.getBoundingClientRect();
    const px = (e.clientX - b.left) / b.width - 0.5, py = (e.clientY - b.top) / b.height - 0.5;
    c.style.setProperty('--rx', `${-py * 8}deg`);
    c.style.setProperty('--ry', `${px * 8}deg`);
  }
  raddrizza(e: PointerEvent) {
    const c = (e.currentTarget as HTMLElement).querySelector('.dentro') as HTMLElement;
    c.style.removeProperty('--rx'); c.style.removeProperty('--ry');
  }

  ngAfterViewInit() {
    if (this.riduci) return;
    const root = this.el.nativeElement;
    this.ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.from('.titolo .parola', { yPercent: 110, opacity: 0, rotate: 4, duration: 0.9, stagger: 0.07 })
        .from('.titolo .ami', { scale: 0.4, rotate: -12, duration: 0.9, ease: 'elastic.out(1, 0.5)' }, '-=0.4')
        .from('.hero .kicker, .hero .sotto, .hero .azioni', { y: 24, opacity: 0, duration: 0.7, stagger: 0.1 }, '-=0.8')
        .from('.polaroid', { y: 140, opacity: 0, rotate: 0, duration: 1, stagger: 0.12, ease: 'back.out(1.4)' }, 0.2)
        .from('.sigillo', { scale: 0, rotate: -120, duration: 1.2, ease: 'elastic.out(1, 0.6)' }, 0.6)
        .from('.solchi .solco', { scaleY: 0, transformOrigin: '50% 100%', duration: 0.6, stagger: 0.04 }, 0.3);

      gsap.to('.polaroid.p1', { yPercent: -18, scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.polaroid.p3', { yPercent: -35, scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.nastro .scorre', { xPercent: -15, scrollTrigger: { trigger: '.nastro', start: 'top bottom', end: 'bottom top', scrub: true } });

      gsap.utils.toArray<HTMLElement>('.rivela').forEach((r) => {
        gsap.from(r, { y: 60, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: r, start: 'top 85%' } });
      });
      gsap.from('.prodotto', { y: 70, opacity: 0, rotate: () => gsap.utils.random(-4, 4), duration: 0.8, stagger: 0.06, ease: 'back.out(1.3)',
        scrollTrigger: { trigger: '.ripiani', start: 'top 80%' } });
      gsap.from('.nuvola .bolla', { scale: 0, opacity: 0, duration: 0.6, stagger: 0.05, ease: 'back.out(2)', scrollTrigger: { trigger: '.nuvola', start: 'top 80%' } });
      gsap.from('.striscia figure', { x: 160, opacity: 0, duration: 0.9, stagger: 0.08, scrollTrigger: { trigger: '.striscia', start: 'top 85%' } });
      gsap.from('.buongiorno', { clipPath: 'inset(0 100% 0 0)', duration: 1.6, ease: 'power2.inOut', scrollTrigger: { trigger: '.freschi', start: 'top 75%' } });
      gsap.to('.coppia .a', { yPercent: -12, rotate: -5, scrollTrigger: { trigger: '.storia', start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.to('.coppia .b', { yPercent: 10, rotate: 5, scrollTrigger: { trigger: '.storia', start: 'top bottom', end: 'bottom top', scrub: true } });
    }, root);
  }

  ngOnDestroy() { this.ctx?.revert(); }
}
