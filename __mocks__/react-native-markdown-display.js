const React = require('react');
const { Text } = require('react-native');

const Markdown = ({ children, ...props }) => {
  return React.createElement(Text, props, children);
};
module.exports = Markdown;
module.exports.default = Markdown;