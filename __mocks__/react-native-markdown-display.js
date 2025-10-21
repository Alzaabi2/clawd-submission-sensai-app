import React from 'react';
import { Text } from 'react-native';

const Markdown = ({ children, ...props }) => {
  return <Text {...props}>{children}</Text>;
};

export default Markdown;
