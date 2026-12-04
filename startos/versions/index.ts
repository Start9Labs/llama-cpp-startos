import { VersionGraph } from '@start9labs/start-sdk'
import { current } from './current'
import { v_12110_1 } from './v12110_1'
import { v_12110_2 } from './v12110_2'
import { v_12774_0 } from './v12774_0'
import { v_1_0_10975_0 } from './v1.0.10975_0'

export const versionGraph = VersionGraph.of({
  current,
  other: [v_1_0_10975_0, v_12110_1, v_12110_2, v_12774_0],
})
