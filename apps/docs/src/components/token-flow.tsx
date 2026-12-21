const flows = {
  build: {
    title: 'Inkstone token build',
    stages: [
      {
        title: 'Generate the ramps',
        description: 'Gosfuig turns the palette recipe into OKLCH ramps with sRGB hex values.',
        files: ['inkstone.palette.json', 'palette.tokens.json'],
      },
      {
        title: 'Resolve the themes',
        description: 'Toghen resolves aliases against the sources for each context.',
        contexts: [
          { name: 'Light', sources: 'Palette + foundation' },
          { name: 'Dark', sources: 'Light sources + dark overrides' },
          { name: 'Obsidian', sources: 'Dark sources + palette overrides' },
          { name: 'Iris and Blume', sources: 'Light or dark sources + palette overrides' },
        ],
      },
      {
        title: 'Publish the artifacts',
        outputs: [
          { name: 'Browser', sources: 'theme.css, obsidian.css, iris.css, blume.css, custom-media.css' },
          { name: 'TypeScript', sources: 'tokens, themeValues, breakpoints' },
          { name: 'Design tools', sources: 'light.json, dark.json, resolver.json' },
        ],
      },
    ],
  },
  button: {
    title: 'A medium Button’s height',
    stages: [
      {
        title: 'Inkstone sets the shared value',
        files: ['--cui-control-height-md'],
      },
      {
        title: 'Button declares a local alias',
        files: ['{control.height.md}', '--cui-component-button-size-md-button-height'],
      },
      {
        title: 'The browser resolves the height',
        description:
          'The medium variant reads the alias on the button and uses the nearest shared value.',
        files: ['.cui-button[data-size="md"]'],
      },
    ],
  },
  cascade: {
    title: 'Cascade order for normal author rules',
    stages: [
      {
        title: 'App resets',
        description: 'A layer declared before the kit.',
        files: ['@layer reset'],
      },
      {
        title: 'CodeUI',
        description: 'Base rules, component styles, then kit overrides.',
        files: ['@layer cui'],
      },
      {
        title: 'App overrides',
        description: 'Unlayered app rules take precedence.',
        files: ['.export-pill'],
      },
    ],
  },
} as const;

export function TokenFlow({ name }: { name: keyof typeof flows }) {
  const { title, stages } = flows[name];
  return (
    <figure className="token-flow not-prose">
      <figcaption>{title}</figcaption>
      <ol className="token-flow-stages" role="list">
        {stages.map(stage => (
          <li key={stage.title}>
            <strong>{stage.title}</strong>
            {'description' in stage && <p>{stage.description}</p>}
            {'files' in stage && stage.files.map(file => <code key={file}>{file}</code>)}
            {('contexts' in stage || 'outputs' in stage) && (
              <dl>
                {('contexts' in stage ? stage.contexts : stage.outputs).map(item => (
                  <div key={item.name}>
                    <dt>{item.name}</dt>
                    <dd>{'outputs' in stage ? <code>{item.sources}</code> : item.sources}</dd>
                  </div>
                ))}
              </dl>
            )}
          </li>
        ))}
      </ol>
    </figure>
  );
}
