import type { Meta, StoryObj } from '@storybook/react';

import FileDrop from '../../lib/FileDrop';

const meta = {
  title: 'Example/FileDrop',
  component: FileDrop,
  tags: ['autodocs'],
  args: {
    uploadFunc: () => {
      console.log('uploadFunc');
    },
    FileSchema: {
      "NAME": {
          name: "NAME",
          required: true,
          type: "string",
      },
      "QUANTITY": {
          name: "QUANTITY",
          required: true,
          type: "number",
      },
      "PRICE": {
          name: "PRICE",
          required: true,
          type: "number",
      },
      "ORDERED_ON": {
          name: "ORDERED_ON",
          required: true,
          type: "date",
      },
    },
  },
} satisfies Meta<typeof FileDrop>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
