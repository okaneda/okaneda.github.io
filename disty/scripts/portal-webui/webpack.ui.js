/**
 * @file webpack.ui.js
 * @purpose Production Webpack configuration for bundling the Okaneda.com Portal UI.
 * @summary Bundles `portal/corp-portal.js` (including reused `corp-*`, `streaming-*`,
 *          modular `portal/util/*`, and `flow-*` Lit components) into `corp-portal.min.js`,
 *          mirroring the dev `index.html` import map across `ui`, `core/util`, and `pkg/*`.
 */

const path = require('path');
const webpack = require('webpack');

module.exports = {
  entry: {
    'corp-portal': path.resolve(__dirname, '../../../portal/corp-portal.js'),
  },

  output: {
    filename: '[name].min.js',
    path: path.resolve(__dirname, '../../../okaneda.github.io'),
  },

  resolve: {
    alias: {
      'ui': path.resolve(__dirname, '../../../portal'),
      'core/util': path.resolve(__dirname, '../../../portal/util'),
      'pkg/lit': 'lit',
      'pkg/bootstrap': 'bootstrap',
      'pkg/marked': 'marked',
      'pkg/dompurify': 'dompurify',
      'pkg/swagger-ui': path.resolve(__dirname, 'node_modules/swagger-ui-dist/swagger-ui-bundle.js'),
      'three': 'three',
      'pkg/three': 'three',
      'pkg/three/addons': 'three/examples/jsm',
      'pkg/d3': 'd3',
      'pkg/protobufjs': 'protobufjs',
      'pkg/@xterm/xterm': '@xterm/xterm',
      'pkg/@xterm/addon-fit': '@xterm/addon-fit',
      'pkg/@fullcalendar/core': '@fullcalendar/core',
      'pkg/@fullcalendar/daygrid': '@fullcalendar/daygrid',
      'pkg/@fullcalendar/timegrid': '@fullcalendar/timegrid',
      'pkg/@googlemaps/js-api-loader': '@googlemaps/js-api-loader',
      'pkg/@mediapipe/tasks-vision': '@mediapipe/tasks-vision',
      'pkg/@tensorflow/tfjs': '@tensorflow/tfjs',
      'pkg/@tensorflow-models/coco-ssd': '@tensorflow-models/coco-ssd',
    },
    modules: [
      path.resolve(__dirname, 'node_modules'),
    ],
  },

  module: {
    rules: [
      {
        test: /\.m?js$/,
        exclude: /node_modules|fujisan\.mjs$|cityknight\.mjs$/,
        use: {
          loader: 'babel-loader',
          options: {
            presets: ['@babel/preset-env'],
          },
        },
      },
    ],
  },

  plugins: [
    new webpack.BannerPlugin({
      banner: 'Okaneda.com Bitcoin-Native Marketplace Portal v1.0.0 | (c) 2026 Okaneda.com | License: BSD',
      entryOnly: true,
    }),
  ],
};
