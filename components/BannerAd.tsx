import React from 'react';

export const BannerAd: React.FC = () => {
    return (
        <div className="flex justify-center items-center my-4 w-full overflow-hidden min-h-[50px]">
            <iframe
                title="ad-banner"
                srcDoc={`
                    <html>
                        <head>
                             <style>body{margin:0;padding:0;display:flex;justify-content:center;align-items:center;background:transparent;}</style>
                        </head>
                        <body>
                            <script type="text/javascript">
                                atOptions = {
                                    'key' : 'fd7e171b2f23d9915071425640e80bb8',
                                    'format' : 'iframe',
                                    'height' : 50,
                                    'width' : 320,
                                    'params' : {}
                                };
                            </script>
                            <script type="text/javascript" src="https://www.highperformanceformat.com/fd7e171b2f23d9915071425640e80bb8/invoke.js"></script>
                        </body>
                    </html>
                `}
                width="320"
                height="50"
                scrolling="no"
                frameBorder="0"
                style={{ border: 'none', overflow: 'hidden' }}
            />
        </div>
    );
};