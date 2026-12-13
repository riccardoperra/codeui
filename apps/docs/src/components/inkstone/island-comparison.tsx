import { islandStyles } from '@codeui/styles/island';

const looks = [
  ['inkstone', 'dark'],
  ['obsidian', 'dark'],
  ['iris', 'dark'],
  ['inkstone', 'light'],
  ['iris', 'light'],
] as const;

export function IslandComparison() {
  return (
    <div className="not-prose island-comparison">
      {looks.map(([palette, theme]) => (
        <div key={palette + theme} data-cui-theme={theme} data-cui-palette={palette}>
          <div className="island-comparison__label">
            <span>{palette}</span>
            <span>{theme}</span>
          </div>
          <div className={islandStyles.root()} data-variant="default">
            <span>Default</span>
            <div className={islandStyles.root()} data-variant="inset">Inset</div>
            <div className={islandStyles.root()} data-variant="raised">Raised</div>
          </div>
        </div>
      ))}
    </div>
  );
}
