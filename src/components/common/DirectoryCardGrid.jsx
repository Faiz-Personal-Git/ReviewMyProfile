import { ArrowUpRight, UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import "./DirectoryCardGrid.css";

export default function DirectoryCardGrid({ eyebrow = "THE DIRECTORY", title, accentTitle, description, items = [], countLabel, className = "" }) {
  return <section className={`blinq-directory ${className}`.trim()}>
    <header className="blinq-directory__heading">
      <div>
        <span className="blinq-directory__eyebrow">{eyebrow}</span>
        <h2>{title}{accentTitle && <><br /><em>{accentTitle}</em></>}</h2>
        {description && <p>{description}</p>}
      </div>
      <span className="blinq-directory__count">{countLabel || `${items.length} DESTINATIONS`}</span>
    </header>
    <div className="blinq-directory__grid">
      {items.map((item, index) => {
        const Icon = item.icon || UserRound;
        return <Link className="blinq-directory__card" key={item.href || item.title} to={item.href}>
          <span className="blinq-directory__number">{String(index + 1).padStart(2, "0")}</span>
          <span className="blinq-directory__icon"><Icon size={17} strokeWidth={1.7} /></span>
          <span className="blinq-directory__copy"><strong>{item.title}</strong>{(item.subtitle || item.description) && <small>{item.subtitle || item.description}</small>}</span>
          <ArrowUpRight className="blinq-directory__arrow" size={17} />
        </Link>;
      })}
    </div>
  </section>;
}
