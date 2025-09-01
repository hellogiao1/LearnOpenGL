#version 330 core
out vec4 FragColor;

in vec2 TexCoords;

// 定义纹理采样器
uniform sampler2D texture_diffuse1;
uniform sampler2D texture_specular1;
uniform sampler2D texture_diffuse2;
uniform sampler2D texture_specular2;

// 控制是否使用特定纹理的标志
uniform bool hasEmissionMap;

uniform float exposure = 1;

void main()
{
    // 直接使用漫反射纹理颜色，不进行复杂的光照计算
    vec4 diffuseColor = texture(texture_diffuse1, TexCoords);
    // vec3 materialColor = diffuseColor.rgb * 2.0; // 增强基础颜色亮度
    
    // 增强发射纹理效果，使其成为主要的发光来源
   /** vec3 emission = vec3(0.0);
    if (hasEmissionMap) {
        vec4 emissionColor = texture(texture_specular1, TexCoords);
        // 提取发射纹理中的红色和绿色通道，因为期望效果中这些颜色比较突出
        float redIntensity = emissionColor.r * 5.0;
        float greenIntensity = emissionColor.g * 5.0;
        float blueIntensity = emissionColor.b * 3.0;
        emission = vec3(redIntensity, greenIntensity, blueIntensity);
    }*/
    const float gamma = 2.2;
    
    vec3 emissionColor = texture(texture_specular1, TexCoords).rgb;
    vec3 diffuseColor1 = texture(texture_specular1, TexCoords).rgb;
    vec3 emissionColor1 = texture(texture_specular1, TexCoords).rgb;

    vec3 hdrColor = emissionColor + diffuseColor1 + emissionColor1;

    // 曝光色调映射
    vec3 mapped = vec3(1.0) - exp(-hdrColor * exposure);
    // Gamma校正 
    mapped = pow(mapped, vec3(1.0 / gamma));
    
    FragColor = vec4(mapped, 1.0) + diffuseColor;
    
    /**vec4 result = diffuseColor + emissionColor + diffuseColor1 + emissionColor1;
    //vec4 result = diffuseColor + emissionColor;
    FragColor = result;*/
    
    // 如果alpha通道太低，则使用透明处理
   /** if (diffuseColor.a < 0.1) {
        FragColor = vec4(result, 0.0); // 完全透明
    } else {
        FragColor = vec4(result, diffuseColor.a);
    }*/
}