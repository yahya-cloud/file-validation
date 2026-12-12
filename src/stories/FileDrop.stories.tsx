import type { Meta, StoryObj } from '@storybook/react';

import FileDrop from '../../lib/FileDrop';
import validationEnum from '../../lib/enum';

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
          valdfunc: [validationEnum.isValidString, validationEnum.isNotEmpty],
      },
      "QUANTITY": {
          name: "QUANTITY",
          required: true,
          type: "number",
          valdfunc: [validationEnum.isValidNumber, validationEnum.isNotEmpty],
      },
      "PRICE": {
          name: "PRICE",
          required: true,
          type: "number",
          valdfunc: [validationEnum.isValidNumber, validationEnum.isNotEmpty],
      },
      "ORDERED_ON": {
          name: "ORDERED_ON",
          required: true,
          type: "date",
          valdfunc: [validationEnum.isValidDate, validationEnum.isNotEmpty],
      },
    },
  },
} satisfies Meta<typeof FileDrop>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
