"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import calendarData from "./calendar-data.json";
import "./home-ux.css";
import publicData from "./public-directory-data.json";
import {
  type PublicGroup,
  zoneHref,
  zoneMeta,
} from "./public-directory";

type CalendarEvent = {
  id: string;
  title: string;
  start: string;
  end: string;
  location: string | null;
  url: string | null;
};
const initialGroups = publicData.grupos as PublicGroup[];
const agendaEvents = calendarData as CalendarEvent[];
const zoneNames = Object.keys(zoneMeta);

function dateFromYmd(value: string) {
  const [year, month, day] = value.slice(0, 10).split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day, 12));
}

function previousDay(value: string) {
  const date = dateFromYmd(value);
  date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10);
}

function monthLabel(key: string) {
  const [year, month] = key.split("-").map(Number);
  const label = new Intl.DateTimeFormat("es-MX", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, 1)));
  return label.charAt(0).toUpperCase() + label.slice(1);
}

function shortMonth(value: string) {
  return new Intl.DateTimeFormat("es-MX", { month: "short", timeZone: "UTC" })
    .format(dateFromYmd(value))
    .replace(".", "");
}

function eventDate(event: CalendarEvent) {
  const allDay = !/(Z|[+-]\d{2}:\d{2})$/.test(event.start);
  const start = event.start.slice(0, 10);
  const end = allDay ? previousDay(event.end) : event.end.slice(0, 10);
  const startDay = Number(start.slice(8, 10));
  const endDay = Number(end.slice(8, 10));
  if (start === end) return `${startDay} de ${shortMonth(start)}`;
  if (start.slice(0, 7) === end.slice(0, 7))
    return `${startDay}–${endDay} de ${shortMonth(start)}`;
  return `${startDay} de ${shortMonth(start)} – ${endDay} de ${shortMonth(end)}`;
}

function eventTime(event: CalendarEvent) {
  if (!/(Z|[+-]\d{2}:\d{2})$/.test(event.start)) return "Todo el día";
  const startTime = event.start.slice(11, 16);
  const endTime = event.end.slice(11, 16);
  if (event.start.slice(0, 10) === event.end.slice(0, 10))
    return `${startTime}–${endTime} h`;
  return `Inicia ${startTime} · termina ${endTime} h`;
}

function Logo() {
  return (
    <span className="brand-shield" aria-hidden="true">
      <img src="/logo-gdll.png" alt="" />
    </span>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="topbar">
      <div className="shell nav-shell">
        <Link className="brand" href="/" onClick={() => setOpen(false)}>
          <Logo />
          <span>
            <strong>FGDLL</strong>
            <small>Guerreros de la Luz</small>
          </span>
        </Link>
        <button
          className="menu-button"
          aria-label="Abrir menú"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <span />
          <span />
          <span />
        </button>
        <nav
          className={open ? "main-nav open" : "main-nav"}
          aria-label="Navegación principal"
        >
          <Link
            className="nav-help"
            href="/ayuda-adicciones-merida"
            onClick={() => setOpen(false)}
          >
            Necesito ayuda
          </Link>
          <Link href="/mapa" onClick={() => setOpen(false)}>
            Grupos
          </Link>
          <a href="#agenda" onClick={() => setOpen(false)}>
            Agenda
          </a>
          <Link href="/formacion" onClick={() => setOpen(false)}>
            Formación
          </Link>
          <Link href="/#conocenos" onClick={() => setOpen(false)}>
            Conócenos
          </Link>
          <Link href="/lider" onClick={() => setOpen(false)}>
            Mi portal
          </Link>

        </nav>
      </div>
    </header>
  );
}

function CalendarAgenda() {
  const months = useMemo(
    () =>
      Array.from(new Set(agendaEvents.map((event) => event.start.slice(0, 7)))),
    [],
  );
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Merida", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  const [activeMonth, setActiveMonth] = useState(months.find(month => month >= today.slice(0, 7)) ?? months[months.length - 1] ?? "");
  const events = agendaEvents.filter((event) =>
    event.start.startsWith(activeMonth),
  );
  return (
    <section className="section calendar-section" id="agenda">
      <div className="shell">
        <div className="section-heading split-heading">
          <div>
            <span className="eyebrow">Agenda FGDLL</span>
            <h2>Una sola agenda para toda la red.</h2>
          </div>
          <p>
            Eventos vigentes y próximos. La misma información alimenta la
            portada, las zonas y el portal de liderazgo.
          </p>
        </div>
        <div
          className="month-tabs"
          role="tablist"
          aria-label="Meses de la agenda"
        >
          {months.map((month) => (
            <button
              key={month}
              type="button"
              role="tab"
              aria-selected={activeMonth === month}
              className={activeMonth === month ? "active" : ""}
              onClick={() => setActiveMonth(month)}
            >
              {monthLabel(month)}
            </button>
          ))}
        </div>
        <div className="month-panel" role="tabpanel">
          <div className="month-heading">
            <h3>{monthLabel(activeMonth)}</h3>
            <span>
              {events.length} {events.length === 1 ? "evento" : "eventos"}
            </span>
          </div>
          <div className="event-list">
            {events.map((event, index) => (
              <article className="event-row" key={event.id}>
                <span className="event-index">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="event-when">
                  <time>{eventDate(event)}</time>
                  <span>{eventTime(event)}</span>
                </div>
                <div className="event-main">
                  <h3>{event.title}</h3>
                  {event.location && (
                    <p className="event-location">⌖ {event.location}</p>
                  )}
                </div>
                {event.url ? (
                  <a
                    className="event-link"
                    href={event.url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Abrir ${event.title} en Google Calendar`}
                  >
                    ↗
                  </a>
                ) : (
                  <span />
                )}
              </article>
            ))}
          </div>
        </div>
        <p className="calendar-source">
          Fuente única: AGENDA FGDLL · Actualización institucional.
        </p>
      </div>
    </section>
  );
}

const publicResources = [
  ["IPE", "Instituto Punto Evolutivo: preparatoria, universidad y formación aliada.", "/ipe"],
  ["Consejería", "Acompañamiento y orientación en adicciones para familias y grupos.", "/consejero"],
  ["Psicología TRASCENDE", "Atención psicológica integral como recurso aliado.", "/psic"],
  ["Ética", "Canal institucional para conocer principios y levantar reportes.", "/etica"],
  ["Portal del líder", "Acceso a servicio, formación, documentos y acuses de junta.", "/lider"],
  ["Edúcate", "Información básica para comprender la adicción y pedir ayuda.", "/ayuda-adicciones-merida#faq"],
  ["Modelos de intervención", "Rutas de apoyo sin prometer soluciones mágicas.", "/ayuda-adicciones-merida#modelos"],
];

function PublicResources() {
  return (
    <section className="section public-resource-section" id="recursos-publicos">
      <div className="shell">
        <div className="section-heading split-heading">
          <div>
            <span className="eyebrow">Recursos públicos</span>
            <h2>Orientación, educación y canales institucionales.</h2>
          </div>
          <p>
            La parte pública se concentra en ayuda rápida, directorios y recursos
            aliados para decidir el siguiente paso.
          </p>
        </div>
        <div className="public-resource-grid">
          {publicResources.map(([title, text, href]) => (
            <Link href={href} key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
              <b>Abrir →</b>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="shell footer-grid">
        <div className="footer-brand">
          <Logo />
          <div>
            <strong>Fraternidad Guerreros de la Luz A.C.</strong>
            <span>Que nadie sufra solo.</span>
          </div>
        </div>
        <div className="footer-links">
          <Link href="/ayuda-adicciones-merida">Necesito ayuda</Link>
          <Link href="/mapa">Mapa y directorio</Link>
          <Link href="/centros">Centros aliados</Link>
          <Link href="/etica">Ética</Link>
          <Link href="/lider">Portal del líder</Link>
          <Link href="/ipe">IPE</Link>
        </div>
        <p>
          © 2026 FGDLL
          <br />
          Información institucional.
        </p>
      </div>
    </footer>
  );
}

export default function Home() {
  const [groups, setGroups] = useState(initialGroups);
  useEffect(() => {
    let active = true;
    fetch("/api/directory", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((result) => {
        if (active && Array.isArray(result.groups) && result.groups.length)
          setGroups(result.groups);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);
  const counts = groups.reduce<Record<string, number>>((acc, group) => {
    acc[group.zone] = (acc[group.zone] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <>
      <Header />
      <main className="home-ux-2027" id="contenido">
        <section className="public-hero family-entry-hero" id="inicio">
          <div className="hero-orb hero-orb-one" />
          <div className="shell public-hero-grid">
            <div className="public-hero-copy">
              <span className="eyebrow light">
                Recuperación · Comunidad · Servicio
              </span>
              <h1>Que nadie sufra solo.</h1>
              <p>
                Si buscas ayuda para ti o para alguien que quieres, podemos escucharte y orientarte. Encuentra un grupo de autoayuda o conoce nuestras opciones de acompañamiento.
              </p>
              <div className="hero-actions">
                <Link
                  className="button button-gold"
                  href="/ayuda-adicciones-merida#orientacion"
                >
                  Necesito ayuda
                </Link>
                <Link
                  className="button button-ghost"
                  href="/mapa"
                >
                  Encontrar un grupo
                </Link>
                <Link
                  className="hero-emergency-button"
                  href="/ayuda-adicciones-merida#emergencia"
                >
                  ¿Es una emergencia?
                </Link>
              </div>
              <div className="hero-direct-contact" aria-label="Contacto directo con FGDLL">
                <span>También puedes comunicarte directamente:</span>
                <a href="https://wa.me/529995481194?text=Hola%2C%20necesito%20orientaci%C3%B3n%20de%20Guerreros%20de%20la%20Luz" target="_blank" rel="noopener noreferrer">WhatsApp · 999 548 1194</a>
                <a href="tel:+529995481194">Llamar · 999 548 1194</a>
              </div>
              <p className="hero-boundary">
                FGDLL no es un centro residencial. Somos una fraternidad de
                ayuda y orientación que trabaja en coordinación con distintos
                centros.
              </p>
              <div className="public-trust">
                <span>
                  <b>{groups.length}</b> grupos en el directorio
                </span>
                <span>
                  <b>5</b> zonas
                </span>
                <span>
                  <b>18</b> años de historia
                </span>
              </div>
            </div>
            <aside className="first-time-card emergency-first-card">
              <span>PRIMERO: SEGURIDAD</span>
              <h2>¿Existe un peligro inmediato?</h2>
              <p>
                Si la persona no responde, tiene dificultad para respirar,
                convulsiones, posible sobredosis, violencia activa o alguien
                está en peligro, llama al 911.
              </p>
              <a href="tel:911">
                Llamar al 911 <b>→</b>
              </a>
              <Link href="/ayuda-adicciones-merida#emergencia">
                Revisar otras señales de urgencia <b>→</b>
              </Link>
            </aside>
          </div>
        </section>

        <section className="help-paths">
          <div className="shell">
            <div>
              <span>NECESITO APOYO</span>
              <h2>Da el primer paso que sí puedes dar hoy.</h2>
            </div>
            <div className="help-path-grid">
              <Link href="/necesito-orientacion#para-mi">
                <b>01</b>
                <strong>Busco ayuda para mí</strong>
                <span>Hablar y encontrar un grupo →</span>
              </Link>
              <Link href="/ayuda-adicciones-merida">
                <b>02</b>
                <strong>Busco ayuda para alguien que quiero</strong>
                <span>Orientación segura para la familia →</span>
              </Link>
              <Link href="/ayuda-adicciones-merida#orientacion">
                <b>03</b>
                <strong>No sé qué tipo de ayuda necesita</strong>
                <span>Solicitar orientación →</span>
              </Link>
            </div>
          </div>
        </section>

        <section className="ux-paths shell" aria-labelledby="ux-paths-title"><h2 id="ux-paths-title">¿Qué necesitas hoy?</h2><div className="ux-path-grid">{[["Recuperación y orientación","/necesito-orientacion","Encuentra apoyo para ti o tu familia."],["Experiencias","/experiencias","Consulta fechas y actividades."],["Formación","/formacion","Cursos y diplomados."],["Mi servicio","/lider","Herramientas para líderes."],["Centros aliados","/centros","Conoce las opciones de atención."],["Escucha y ética","/etica#reporte","Consulta principios o presenta un reporte."]].map(([title,href,desc])=><Link key={href} href={href}><strong>{title}</strong><span>{desc}</span><span aria-hidden="true">→</span></Link>)}</div></section>
        <section className="ux-directory shell" id="directorio"><h2>Encuentra tu grupo</h2><p>Consulta los horarios, direcciones y contactos públicos de los grupos.</p><Link className="button button-gold" href="/mapa">Abrir mapa y directorio</Link></section>
        <CalendarAgenda />
        <PublicResources />

        <section className="section network-map" id="mapa">
          <div className="shell">
            <div className="section-heading split-heading">
              <div>
                <span className="eyebrow light">Mapa nacional</span>
                <h2>Cinco zonas. Una sola fraternidad.</h2>
              </div>
              <p>
                Explora cada zona, consulta sus grupos y abre la ubicación
                registrada para llegar sin perderte.
              </p>
            </div>
            <div className="national-map-board">
              <div className="map-core">
                <Logo />
                <strong>FGDLL</strong>
                <span>Red nacional</span>
              </div>
              {zoneNames.map((zone, index) => (
                <Link
                  key={zone}
                  href={zoneHref(zone)}
                  className={`map-zone map-zone-${index + 1}`}
                >
                  <span>{zoneMeta[zone].icon}</span>
                  <div>
                    <small>ZONA</small>
                    <strong>{zone}</strong>
                    <em>{counts[zone] ?? 0} grupos</em>
                  </div>
                  <b>→</b>
                </Link>
              ))}
            </div>
          </div>
        </section>



        <section className="section history-section" id="conocenos">
          <div className="shell history-grid">
            <div>
              <span className="history-number">18</span>
              <small>AÑOS CAMINANDO JUNTOS</small>
            </div>
            <div>
              <span className="eyebrow">Conócenos</span>
              <h2>
                Una historia hecha de personas que decidieron volver por alguien
                más.
              </h2>
              <p>
                Guerreros de la Luz nació en 2008 con una convicción sencilla:
                el dolor no debe vivirse en soledad. Hoy seguimos abriendo
                espacios de recuperación, servicio, formación y comunidad.
              </p>
              <Link className="button button-outline" href="/etica">
                Conocer nuestros principios
              </Link>
            </div>
          </div>
        </section>

        <section className="closing public-closing">
          <div className="shell">
            <span className="eyebrow light">Aquí comienza el camino</span>
            <h2>No tienes que resolver toda tu vida hoy.</h2>
            <p>Solo necesitas dar un primer paso acompañado.</p>
            <div className="hero-actions">
              <a className="button button-gold" href="#directorio">
                Encontrar un grupo
              </a>
                <Link className="button button-ghost" href="/ayuda-adicciones-merida#orientacion">
                Contáctenme
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <nav className="ux-mobile-nav" aria-label="Accesos rápidos"><Link href="/" aria-current="page">Inicio</Link><Link href="/mapa">Grupos</Link><Link href="/#agenda">Agenda</Link><Link href="/#recursos-publicos">Recursos</Link><Link href="/lider">Mi portal</Link></nav>
    </>
  );
}
