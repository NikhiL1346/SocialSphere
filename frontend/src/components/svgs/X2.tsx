import icon from './s2svg.svg';
import React, { ImgHTMLAttributes } from 'react';

export interface X2SvgProps extends ImgHTMLAttributes<HTMLImageElement> { }

const X2Svg: React.FC<X2SvgProps> = (props) => (
	<img src={icon} alt="Sphere Icon" {...props} />
);

export default X2Svg;