import { LinkList } from "../../components/content/LinkList";
import { ScreenFrame } from "../../components/menus/ScreenFrame";
import { gameContent } from "../../data";
import { useNavigation } from "../../state/NavigationContext";
import { assetUrl } from "../../utils/assetPath";

export function AboutScreen() {
  const { open } = useNavigation();
  const { name, tagline, bio, skills, links, avatar } = gameContent.profile;

  return (
    <ScreenFrame title="About Me">
      <article className="about">
        <header className="about__header">
          <span className="about__avatar" aria-hidden="true">
            {avatar ? <img src={assetUrl(avatar)} alt="" draggable={false} /> : name.charAt(0)}
          </span>
          <div>
            <h2 className="about__name">{name}</h2>
            <p className="about__tagline">{tagline}</p>
          </div>
        </header>
        {bio.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        {skills.map(({ group, items }) => (
          <section key={group}>
            <h3 className="about__heading">{group}</h3>
            <ul className="tag-list">
              {items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
        <LinkList links={links} />
        <div className="about__actions">
          <button type="button" className="button button--primary" onClick={() => open("projects")}>
            See my projects
          </button>
        </div>
      </article>
    </ScreenFrame>
  );
}
