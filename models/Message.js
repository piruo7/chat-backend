import { DataTypes } from 'sequelize';
import { sequelize } from '../db.js';

export const Message = sequelize.define('Message', {
  texto: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  creadorId: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  fecha: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
});
