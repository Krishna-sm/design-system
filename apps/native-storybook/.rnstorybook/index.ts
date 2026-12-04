import { storybookStorage } from './preview';
import { view } from './storybook.requires';

const StorybookUIRoot = view.getStorybookUI({
  storage: storybookStorage,
});

export default StorybookUIRoot;
