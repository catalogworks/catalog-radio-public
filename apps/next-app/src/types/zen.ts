export interface ParamInfo {
  name: string;
  min?: number;
  max?: number;
  defaultValue?: number;
  idx?: number;
}

export type ExportedParameter = ParamInfo & {
  tag?: string;
  id: string;
};

export type ExportedBuffer = {
  id: string;
  idx: number;
  channels: number;
  size: number;
  name?: string;
};

export type ExportedClick = {
  id: string;
  idx: number;
  name?: string;
};

export type ExportedPreset = {
  [id: string]: number;
};

export type ExportedPatch = {
  id: string;
  workletCode: string;
  visualsCode?: string;
  parameters: ExportedParameter[];
  presets: ExportedPreset[];
  clicks: ExportedClick[];
  dataBuffers: ExportedBuffer[];
};
