#include <iostream>
#include <filesystem>

int main() {
    // 打印当前工作目录
    std::cout << "当前工作目录: " << std::filesystem::current_path().string() << std::endl;
    
    // 测试着色器文件路径
    std::string vertexShaderPath = "F:/LearnRender/LearnOpenGL/LearnOpenGL/anim_model.vert";
    std::cout << "检查顶点着色器文件: " << vertexShaderPath << std::endl;
    if (std::filesystem::exists(vertexShaderPath)) {
        std::cout << "顶点着色器文件存在" << std::endl;
    } else {
        std::cout << "错误：顶点着色器文件不存在" << std::endl;
    }
    
    // 测试模型文件路径
    std::string modelPath = "F:/LearnRender/LearnOpenGL/LearnOpenGL/resources/objects/phoenixbird/source/fly.fbx";
    std::cout << "检查模型文件: " << modelPath << std::endl;
    if (std::filesystem::exists(modelPath)) {
        std::cout << "模型文件存在" << std::endl;
    } else {
        std::cout << "错误：模型文件不存在" << std::endl;
    }
    
    // 尝试切换工作目录
    try {
        std::filesystem::current_path("F:/LearnRender/LearnOpenGL");
        std::cout << "切换工作目录到: " << std::filesystem::current_path().string() << std::endl;
        
        // 再次检查相对路径
        std::string relVertexPath = "LearnOpenGL/anim_model.vert";
        std::cout << "检查相对路径顶点着色器: " << relVertexPath << std::endl;
        if (std::filesystem::exists(relVertexPath)) {
            std::cout << "相对路径顶点着色器文件存在" << std::endl;
        } else {
            std::cout << "错误：相对路径顶点着色器文件不存在" << std::endl;
        }
    } catch (const std::exception& e) {
        std::cout << "切换工作目录失败: " << e.what() << std::endl;
    }
    
    // 暂停以查看输出
    std::cout << "按任意键继续..." << std::endl;
    std::cin.get();
    
    return 0;
}