import React from 'react';
import { EngineApp } from '@langapps/engine';

import { config } from './src/config';

export default function App() {
  return <EngineApp config={config} />;
}
