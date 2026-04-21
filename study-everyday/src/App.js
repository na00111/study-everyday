import { useState } from 'react';

import React, { useRef } from "react";




const App = () => {
    //useRuf 생성 : 특정 DOM요소를 가리킬 '빈 이름표'를 만든다.
    //초기값은 비어있지만 , 아래 ref={buttonRef}를 만나는 순간 해당 버튼을 가리키게 된다.
  const buttonRef1 = useRef();
  const buttonRef2 = useRef();
  return(
    <div className="box ">
      <h1>The Button has a ref</h1>  
      <button
        onClick={() => {
          console.log(buttonRef1.current);
        
        }}
        
        ref={buttonRef1}
        className="button">
          Special Button
       </button>

       <button
       onClick={() => {
        console.log(buttonRef2.current);
       }} ref={buttonRef2} className='button2'>
       
        button
       </button>
    </div>
   
  );
}


export default App;