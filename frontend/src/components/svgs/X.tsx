import myIcon from './s.svg';
import React, { ImgHTMLAttributes } from 'react';

export interface XSvgProps extends ImgHTMLAttributes<HTMLImageElement> { }

const XSvg: React.FC<XSvgProps> = (props) => (
	<img src={myIcon} alt="Sphere Icon" {...props} />
);

export default XSvg;
