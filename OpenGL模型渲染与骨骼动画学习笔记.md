# OpenGL模型渲染与骨骼动画学习笔记

## 项目概述

这是一个基于OpenGL的3D模型渲染与骨骼动画学习项目，主要用于学习和实践现代OpenGL的3D渲染技术和角色动画系统。通过该项目，可以深入理解3D模型加载、纹理映射、相机控制以及复杂的骨骼动画实现原理。

## 核心功能详解

### 1. 3D模型加载与渲染系统

**模型加载流程**：
- 通过Assimp库支持多种3D模型格式的导入（如DAE、OBJ、FBX等）
- 解析模型的层级结构、顶点数据、纹理坐标和法线信息
- 将模型数据转换为OpenGL可识别的格式

**关键技术点**：
- 使用Assimp的Importer类读取模型文件
- 递归处理模型的节点层次结构
- 支持多种纹理类型（漫反射、镜面反射等）
- 优化纹理加载，避免重复加载相同纹理

### 2. 骨骼动画系统

**动画实现原理**：
- 基于关键帧的骨骼动画系统
- 支持位置、旋转和缩放的关键帧插值
- 实现骨骼权重计算，支持多个骨骼影响同一个顶点

**核心组件**：
- Animation类：存储动画数据和关键帧信息
- Bone类：管理骨骼的变换和关键帧
- Animator类：控制动画播放和时间更新
- 着色器支持：在顶点着色器中实现骨骼变换计算

### 3. 相机控制系统

**功能特点**：
- 实现第一人称相机控制
- 支持WASDQE键进行前后左右上下移动
- 支持鼠标控制视角旋转
- 可调节移动速度和鼠标灵敏度

**实现原理**：
- 使用欧拉角（Yaw、Pitch）控制相机方向
- 根据相机位置和方向计算视图矩阵
- 处理键盘和鼠标输入，更新相机状态

### 4. 着色器管理系统

**着色器功能**：
- 支持基本的顶点着色器和片段着色器
- 实现骨骼变换的顶点着色器
- 支持矩阵变换、纹理采样等操作
- 提供统一的着色器接口，方便设置uniform变量

## 项目结构

### 主要文件与目录

```
LearnOpenGL/
├── MainTest.cpp          # 主程序入口
├── model.h               # 模型加载与渲染
├── mesh.h                # 网格数据结构
├── animation.h           # 动画数据处理
├── animator.h            # 动画播放控制
├── bone.h                # 骨骼数据结构
├── camera.h              # 相机控制
├── shader_s.h            # 着色器管理
├── anim_model.vert       # 动画模型顶点着色器
├── anim_model.frag       # 动画模型片段着色器
└── resources/            # 资源文件夹
    ├── objects/          # 3D模型文件
    └── textures/         # 纹理文件
```

### 核心类关系图

```
MainTest --> Camera        # 使用相机控制视角
        --> Shader         # 使用着色器进行渲染
        --> Model          # 加载和渲染模型
        --> Animation      # 加载动画数据
        --> Animator       # 控制动画播放

Model --> Mesh             # 模型由多个网格组成
Mesh --> Vertex            # 网格包含顶点数据
     --> Texture           # 网格包含纹理数据

Animation --> Bone         # 动画包含多个骨骼
Animator --> Animation     # 动画控制器使用动画数据
```

## 技术栈

| 技术/库 | 用途 | 文件位置 |
|---------|------|----------|
| OpenGL  | 图形渲染API | glad.c |
| GLFW    | 窗口创建与输入处理 | MainTest.cpp |
| GLM     | 数学库（矩阵、向量） | 多个头文件引用 |
| Assimp  | 3D模型导入库 | model.h, animation.h |
| stb_image | 图像加载库 | stb_image.h |

## 关键类和文件解析

### Model类（model.h）

**主要功能**：负责从文件加载3D模型并管理模型的渲染。

```cpp
class Model {
public:
    // 存储已加载的纹理，避免重复加载
    vector<Texture> textures_loaded;
    // 存储模型的所有网格
    vector<Mesh> meshes;
    string directory;
    bool gammaCorrection;

    // 构造函数，从文件路径加载模型
    Model(string const &path, bool gamma = false);

    // 绘制模型
    void Draw(Shader &shader);

private:
    // 加载模型的核心方法
    void loadModel(string const &path);
    // 递归处理模型节点
    void processNode(aiNode *node, const aiScene *scene);
    // 处理单个网格
    Mesh processMesh(aiMesh *mesh, const aiScene *scene);
};
```

### Animation类（animation.h）

**主要功能**：存储动画数据，包括骨骼、关键帧和动画时长等信息。

```cpp
class Animation {
public:
    // 构造函数，从文件加载动画数据
    Animation(const std::string& animationPath, Model* model);
    
    // 查找特定名称的骨骼
    Bone* FindBone(const std::string& name);
    
    // 获取动画时长
    float GetDuration() const { return m_Duration; }
    
    // 获取每秒帧数
    float GetTicksPerSecond() const { return m_TicksPerSecond; }
    
    // 获取根节点
    const AssimpNodeData& GetRootNode() const { return m_RootNode; }

private:
    // 解析节点层次结构
    void ReadHierarchyData(AssimpNodeData& dest, const aiNode* src);
    // 解析骨骼数据
    void ReadMissingBones(const aiAnimation* animation, Model& model);
    
    float m_Duration;          // 动画总时长
    float m_TicksPerSecond;    // 每秒帧数
    AssimpNodeData m_RootNode; // 动画根节点
    vector<Bone> m_Bones;      // 骨骼列表
};
```

### Animator类（animator.h）

**主要功能**：控制动画播放，计算当前帧的骨骼变换矩阵。

```cpp
class Animator {
public:
    // 构造函数，指定要播放的动画
    Animator(Animation* animation);
    
    // 更新动画时间
    void UpdateAnimation(float dt);
    
    // 切换动画
    void PlayAnimation(Animation* pAnimation);
    
    // 获取最终的骨骼变换矩阵
    std::vector<glm::mat4> GetFinalBoneMatrices() { return m_FinalBoneMatrices; }

private:
    // 递归计算骨骼变换
    void CalculateBoneTransform(const AssimpNodeData* node, glm::mat4 parentTransform);
    
    Animation* m_CurrentAnimation;  // 当前播放的动画
    float m_CurrentTime;            // 当前时间
    float m_DeltaTime;              // 时间增量
    std::vector<glm::mat4> m_FinalBoneMatrices;  // 最终的骨骼变换矩阵
};
```

### Camera类（camera.h）

**主要功能**：实现相机控制，包括移动、旋转和视图矩阵计算。

```cpp
class Camera {
public:
    // 相机属性
    glm::vec3 Position;  // 相机位置
    glm::vec3 Front;     // 相机前方
    glm::vec3 Up;        // 相机上方
    glm::vec3 Right;     // 相机右方
    glm::vec3 WorldUp;   // 世界坐标系上方
    
    // 欧拉角
    float Yaw;           // 偏航角
    float Pitch;         // 俯仰角
    
    // 相机参数
    float MovementSpeed; // 移动速度
    float MouseSensitivity; // 鼠标灵敏度
    float Zoom;          // 缩放系数

    // 构造函数
    Camera(glm::vec3 position = glm::vec3(0.0f, 0.0f, 0.0f), 
           glm::vec3 up = glm::vec3(0.0f, 1.0f, 0.0f), 
           float yaw = YAW, float pitch = PITCH);
    
    // 获取视图矩阵
    glm::mat4 GetViewMatrix();
    
    // 处理键盘输入
    void ProcessKeyboard(Camera_Movement direction, float deltaTime);
    
    // 处理鼠标移动
    void ProcessMouseMovement(float xoffset, float yoffset, bool constrainPitch = true);
    
    // 处理鼠标滚轮
    void ProcessMouseScroll(float yoffset);
};
```

### Shader类（shader_s.h）

**主要功能**：管理着色器程序的加载、编译和使用。

```cpp
class Shader {
public:
    unsigned int ID;  // 着色器程序ID
    
    // 构造函数，从文件加载着色器
    Shader(const char* vertexPath, const char* fragmentPath);
    
    // 使用着色器程序
    void use();
    
    // 设置uniform变量
    void setBool(const std::string &name, bool value) const;
    void setInt(const std::string &name, int value) const;
    void setFloat(const std::string &name, float value) const;
    void setVec2(const std::string &name, const glm::vec2 &value) const;
    void setVec3(const std::string &name, const glm::vec3 &value) const;
    void setVec4(const std::string &name, const glm::vec4 &value) const;
    void setMat2(const std::string &name, const glm::mat2 &mat) const;
    void setMat3(const std::string &name, const glm::mat3 &mat) const;
    void setMat4(const std::string &name, const glm::mat4 &mat) const;

private:
    // 检查着色器编译/链接错误
    void checkCompileErrors(unsigned int shader, std::string type);
};
```

## 核心代码示例与解析

### 主程序流程（MainTest.cpp）

```cpp
int main() {
    // 初始化GLFW和窗口
    glfwInit();
    // 设置OpenGL版本和配置
    glfwWindowHint(GLFW_CONTEXT_VERSION_MAJOR, 3);
    glfwWindowHint(GLFW_CONTEXT_VERSION_MINOR, 3);
    glfwWindowHint(GLFW_OPENGL_PROFILE, GLFW_OPENGL_CORE_PROFILE);
    
    // 创建窗口
    GLFWwindow* window = glfwCreateWindow(SCR_WIDTH, SCR_HEIGHT, "LearnOpenGL", NULL, NULL);
    
    // 初始化GLAD
    gladLoadGLLoader((GLADloadproc)glfwGetProcAddress);
    
    // 配置OpenGL状态
    glEnable(GL_DEPTH_TEST);
    
    // 加载着色器
    Shader ourShader("anim_model.vert", "anim_model.frag");
    
    // 加载模型和动画
    Model ourModel("resources/objects/vampire/dancing_vampire.dae");
    Animation danceAnimation("resources/objects/vampire/dancing_vampire.dae", &ourModel);
    Animator animator(&danceAnimation);
    
    // 主循环
    while (!glfwWindowShouldClose(window)) {
        // 计算时间增量
        float currentFrame = glfwGetTime();
        deltaTime = currentFrame - lastFrame;
        lastFrame = currentFrame;
        
        // 处理输入
        processInput(window);
        
        // 更新动画
        animator.UpdateAnimation(deltaTime);
        
        // 渲染
        glClearColor(0.05f, 0.05f, 0.05f, 1.0f);
        glClear(GL_COLOR_BUFFER_BIT | GL_DEPTH_BUFFER_BIT);
        
        // 使用着色器
        ourShader.use();
        
        // 设置视图和投影矩阵
        glm::mat4 projection = glm::perspective(glm::radians(camera.Zoom), 
                           (float)SCR_WIDTH / (float)SCR_HEIGHT, 0.1f, 100.0f);
        glm::mat4 view = camera.GetViewMatrix();
        ourShader.setMat4("projection", projection);
        ourShader.setMat4("view", view);
        
        // 获取并设置骨骼变换矩阵
        auto transforms = animator.GetFinalBoneMatrices();
        for (int i = 0; i < transforms.size(); ++i)
            ourShader.setMat4("finalBonesMatrices[" + std::to_string(i) + "]", transforms[i]);
        
        // 设置模型矩阵并绘制模型
        glm::mat4 modelMat = glm::mat4(1.0f);
        modelMat = glm::translate(modelMat, glm::vec3(0.0f, -0.4f, 0.0f));
        modelMat = glm::scale(modelMat, glm::vec3(.5f, .5f, .5f));
        ourShader.setMat4("model", modelMat);
        ourModel.Draw(ourShader);
        
        // 交换缓冲区并处理事件
        glfwSwapBuffers(window);
        glfwPollEvents();
    }
    
    // 清理
    glfwTerminate();
    return 0;
}
```

### 骨骼动画顶点着色器（anim_model.vert）

```glsl
#version 330 core

layout(location = 0) in vec3 pos;
layout(location = 1) in vec3 norm;
layout(location = 2) in vec2 tex;
layout(location = 3) in vec3 tangent;
layout(location = 4) in vec3 bitangent;
layout(location = 5) in ivec4 boneIds;
layout(location = 6) in vec4 weights;

uniform mat4 projection;
uniform mat4 view;
uniform mat4 model;

const int MAX_BONES = 100;
const int MAX_BONE_INFLUENCE = 4;
uniform mat4 finalBonesMatrices[MAX_BONES];

out vec2 TexCoords;

void main() {
    // 计算顶点受骨骼影响的最终位置
    vec4 totalPosition = vec4(0.0f);
    for(int i = 0 ; i < MAX_BONE_INFLUENCE ; i++) {
        if(boneIds[i] == -1)
            continue;
        if(boneIds[i] >= MAX_BONES) {
            totalPosition = vec4(pos, 1.0f);
            break;
        }
        // 应用骨骼变换和权重
        vec4 localPosition = finalBonesMatrices[boneIds[i]] * vec4(pos, 1.0f);
        totalPosition += localPosition * weights[i];
        // 计算法线（注意：实际应用中应单独处理法线变换）
        vec3 localNormal = mat3(finalBonesMatrices[boneIds[i]]) * norm;
    }
    
    // 应用模型-视图-投影变换
    mat4 viewModel = view * model;
    gl_Position = projection * viewModel * totalPosition;
    
    // 传递纹理坐标给片段着色器
    TexCoords = tex;
}
```

## 运行与交互说明

### 运行环境要求

- 支持OpenGL 3.3以上的显卡
- 安装Visual Studio（项目使用.sln解决方案文件）
- 依赖库：GLFW、GLM、Assimp、stb_image

### 交互控制

- **WASD键**：前后左右移动相机
- **QE键**：上下移动相机
- **鼠标移动**：控制相机视角
- **ESC键**：退出程序

## 学习要点总结

1. **现代OpenGL渲染管线**：
   - 理解顶点着色器、片段着色器的作用
   - 掌握VAO、VBO、EBO等缓冲区对象的使用
   - 熟悉矩阵变换在3D渲染中的应用

2. **3D模型加载技术**：
   - Assimp库的使用方法
   - 模型数据的解析和转换
   - 纹理映射原理和实现

3. **骨骼动画原理**：
   - 骨骼层级结构和关键帧动画
   - 骨骼权重和顶点蒙皮
   - 动画插值计算
   - GPU端的骨骼变换实现

4. **相机控制实现**：
   - 欧拉角和相机方向计算
   - 第一人称相机移动算法
   - 视图矩阵的推导和应用

5. **性能优化考量**：
   - 纹理复用策略
   - 批处理渲染
   - 矩阵运算优化

## 扩展学习方向

1. **PBR材质系统**：项目中已有部分PBR纹理资源，可以扩展实现基于物理的渲染
2. **高级动画技术**：实现动画混合、过渡和状态机
3. **光照系统**：增强光照模型，实现全局光照、阴影等效果
4. **粒子系统**：添加特效支持
5. **场景管理**：实现复杂场景的加载和管理

通过学习和扩展这个项目，可以全面掌握现代3D渲染技术，为游戏开发、虚拟现实等领域打下坚实基础。