import { LinkList } from "../../components/content/LinkList";
import { ScreenFrame } from "../../components/menus/ScreenFrame";
import { gameContent } from "../../data";

export function ProjectsScreen() {
  return (
    <ScreenFrame title="Projects">
      {gameContent.projects.length === 0 ? (
        <p className="placeholder-text">No projects have been added yet.</p>
      ) : (
        <ul className="project-grid">
          {gameContent.projects.map((project) => (
            <li key={project.id} className="project-card">
              <h2 className="project-card__title">{project.title}</h2>
              <p className="project-card__description">{project.description}</p>
              <ul className="tag-list">
                {project.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
              <LinkList links={project.links} />
            </li>
          ))}
        </ul>
      )}
    </ScreenFrame>
  );
}
